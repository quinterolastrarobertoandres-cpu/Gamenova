from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
import os
import sqlite3
from datetime import datetime, timedelta
import hashlib
import secrets

app = Flask(__name__, static_folder='../frontend', static_url_path='')
app.secret_key = 'gamenova_secret_key_2023'

# Configuración CORS más permisiva
CORS(app, 
     origins=["http://localhost:5000", "http://127.0.0.1:5000", "http://localhost:3000"],
     supports_credentials=True,
     allow_headers=["Content-Type", "Authorization"])

# Configuración de la base de datos
DATABASE = 'gamenova.db'

def get_db_connection():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def hash_password(password):
    """Hashear contraseña de forma segura"""
    return hashlib.sha256(password.encode()).hexdigest()

def init_db():
    """Inicializar la base de datos con todas las tablas necesarias"""
    conn = get_db_connection()
    
    try:
        # Tabla de usuarios
        conn.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                avatar_url TEXT DEFAULT 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop&crop=face',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                last_login DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Tabla de noticias
        conn.execute('''
            CREATE TABLE IF NOT EXISTS news (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                content TEXT NOT NULL,
                excerpt TEXT,
                image_url TEXT,
                date_published DATETIME DEFAULT CURRENT_TIMESTAMP,
                author TEXT DEFAULT 'GameNova Team'
            )
        ''')
        
        # Tabla de temas del foro
        conn.execute('''
            CREATE TABLE IF NOT EXISTS forum_topics (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                content TEXT NOT NULL,
                author TEXT NOT NULL,
                author_id INTEGER,
                date_created DATETIME DEFAULT CURRENT_TIMESTAMP,
                replies INTEGER DEFAULT 0,
                views INTEGER DEFAULT 0,
                FOREIGN KEY (author_id) REFERENCES users (id)
            )
        ''')
        
        # Tabla de sesiones
        conn.execute('''
            CREATE TABLE IF NOT EXISTS user_sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                session_token TEXT UNIQUE NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                expires_at DATETIME,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ''')
        
        # Insertar datos de ejemplo si las tablas están vacías
        cursor = conn.execute('SELECT COUNT(*) as count FROM news')
        if cursor.fetchone()[0] == 0:
            sample_news = [
                ('Kingdom Come: Deliverance 2 - Fecha de lanzamiento confirmada', 
                 'Warhorse Studios ha confirmado oficialmente la fecha de lanzamiento para la esperada secuela.',
                 'Fecha de lanzamiento confirmada para Kingdom Come: Deliverance 2.',
                 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&h=400&fit=crop'),
                ('Donkey Kong Bananza revela nuevo tráiler', 
                 'Nintendo ha mostrado un nuevo tráiler que revela mundos inéditos.',
                 'Nuevo tráiler revelado para Donkey Kong Bananza.',
                 'https://images.unsplash.com/photo-1551103782-8ab07afd45c1?w=600&h=400&fit=crop')
            ]
            
            for news in sample_news:
                conn.execute('INSERT INTO news (title, content, excerpt, image_url) VALUES (?, ?, ?, ?)', news)
        
        cursor = conn.execute('SELECT COUNT(*) as count FROM forum_topics')
        if cursor.fetchone()[0] == 0:
            sample_topics = [
                ('¿Cuál es tu juego más esperado de 2024?', 
                 'Con tantos lanzamientos anunciados, me pregunto cuál es el juego que más están esperando.',
                 'GamerPro23', 1),
            ]
            
            for topic in sample_topics:
                conn.execute('INSERT INTO forum_topics (title, content, author, author_id) VALUES (?, ?, ?, ?)', topic)
        
        # Insertar usuario admin de ejemplo
        cursor = conn.execute('SELECT COUNT(*) as count FROM users')
        if cursor.fetchone()[0] == 0:
            admin_password = hash_password('admin123')
            conn.execute('''
                INSERT INTO users (username, email, password) 
                VALUES (?, ?, ?)
            ''', ('admin', 'admin@gamenova.com', admin_password))
        
        conn.commit()
        print("✅ Base de datos inicializada correctamente")
        
    except Exception as e:
        print(f"❌ Error inicializando base de datos: {e}")
        conn.rollback()
    finally:
        conn.close()

# ==================== RUTAS DE AUTENTICACIÓN ====================

@app.route('/api/register', methods=['POST', 'OPTIONS'])
def register():
    """Registrar nuevo usuario"""
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        data = request.get_json()
        print(f"📝 Registro recibido: {data}")
        
        if not data or not data.get('username') or not data.get('email') or not data.get('password'):
            return jsonify({'success': False, 'error': 'Todos los campos son requeridos'}), 400
        
        username = data['username'].strip()
        email = data['email'].strip().lower()
        password = data['password']
        
        # Validaciones básicas
        if len(username) < 3:
            return jsonify({'success': False, 'error': 'El usuario debe tener al menos 3 caracteres'}), 400
        
        if len(password) < 6:
            return jsonify({'success': False, 'error': 'La contraseña debe tener al menos 6 caracteres'}), 400
        
        if '@' not in email:
            return jsonify({'success': False, 'error': 'Email inválido'}), 400
        
        conn = get_db_connection()
        
        # Verificar si el usuario o email ya existen
        existing_user = conn.execute(
            'SELECT id FROM users WHERE username = ? OR email = ?', 
            (username, email)
        ).fetchone()
        
        if existing_user:
            conn.close()
            return jsonify({'success': False, 'error': 'El usuario o email ya existe'}), 400
        
        # Hashear contraseña y crear usuario
        hashed_password = hash_password(password)
        
        cursor = conn.execute('''
            INSERT INTO users (username, email, password) 
            VALUES (?, ?, ?)
        ''', (username, email, hashed_password))
        
        user_id = cursor.lastrowid
        
        # Crear sesión
        session_token = secrets.token_urlsafe(32)
        expires_at = datetime.now() + timedelta(days=30)
        
        conn.execute('''
            INSERT INTO user_sessions (user_id, session_token, expires_at)
            VALUES (?, ?, ?)
        ''', (user_id, session_token, expires_at))
        
        # Obtener datos del usuario
        user = conn.execute(
            'SELECT id, username, email, avatar_url FROM users WHERE id = ?', 
            (user_id,)
        ).fetchone()
        
        conn.commit()
        conn.close()
        
        response = jsonify({
            'success': True,
            'message': 'Registro exitoso',
            'user': {
                'id': user['id'],
                'username': user['username'],
                'email': user['email'],
                'avatar_url': user['avatar_url']
            },
            'session_token': session_token
        })
        
        return response
        
    except Exception as e:
        print(f"❌ Error en registro: {e}")
        return jsonify({'success': False, 'error': 'Error en el servidor'}), 500

@app.route('/api/login', methods=['POST', 'OPTIONS'])
def login():
    """Iniciar sesión"""
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        data = request.get_json()
        print(f"🔐 Login recibido: {data}")
        
        if not data or not data.get('username') or not data.get('password'):
            return jsonify({'success': False, 'error': 'Usuario y contraseña requeridos'}), 400
        
        username = data['username'].strip()
        password = data['password']
        hashed_password = hash_password(password)
        
        conn = get_db_connection()
        
        # Buscar usuario por username o email
        user = conn.execute('''
            SELECT id, username, email, password, avatar_url 
            FROM users 
            WHERE (username = ? OR email = ?) AND password = ?
        ''', (username, username, hashed_password)).fetchone()
        
        if not user:
            conn.close()
            return jsonify({'success': False, 'error': 'Usuario o contraseña incorrectos'}), 401
        
        # Crear nueva sesión
        session_token = secrets.token_urlsafe(32)
        expires_at = datetime.now() + timedelta(days=30)
        
        # Eliminar sesiones antiguas
        conn.execute('DELETE FROM user_sessions WHERE user_id = ?', (user['id'],))
        
        conn.execute('''
            INSERT INTO user_sessions (user_id, session_token, expires_at)
            VALUES (?, ?, ?)
        ''', (user['id'], session_token, expires_at))
        
        # Actualizar último login
        conn.execute('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?', (user['id'],))
        
        conn.commit()
        conn.close()
        
        return jsonify({
            'success': True,
            'message': 'Login exitoso',
            'user': {
                'id': user['id'],
                'username': user['username'],
                'email': user['email'],
                'avatar_url': user['avatar_url']
            },
            'session_token': session_token
        })
        
    except Exception as e:
        print(f"❌ Error en login: {e}")
        return jsonify({'success': False, 'error': 'Error en el servidor'}), 500

@app.route('/api/logout', methods=['POST', 'OPTIONS'])
def logout():
    """Cerrar sesión"""
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        data = request.get_json()
        
        if not data or not data.get('session_token'):
            return jsonify({'success': False, 'error': 'Token de sesión requerido'}), 400
        
        session_token = data['session_token']
        
        conn = get_db_connection()
        conn.execute('DELETE FROM user_sessions WHERE session_token = ?', (session_token,))
        conn.commit()
        conn.close()
        
        return jsonify({'success': True, 'message': 'Sesión cerrada exitosamente'})
    
    except Exception as e:
        print(f"❌ Error en logout: {e}")
        return jsonify({'success': False, 'error': 'Error en el servidor'}), 500

@app.route('/api/user/profile', methods=['GET', 'OPTIONS'])
def get_user_profile():
    """Obtener perfil del usuario"""
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        auth_header = request.headers.get('Authorization', '')
        print(f"🔍 Authorization header: {auth_header}")
        
        if not auth_header.startswith('Bearer '):
            return jsonify({'success': False, 'error': 'No autorizado'}), 401
            
        session_token = auth_header.replace('Bearer ', '')
        
        conn = get_db_connection()
        
        user_session = conn.execute('''
            SELECT u.id, u.username, u.email, u.avatar_url, u.created_at
            FROM users u
            JOIN user_sessions us ON u.id = us.user_id
            WHERE us.session_token = ? AND us.expires_at > CURRENT_TIMESTAMP
        ''', (session_token,)).fetchone()
        
        conn.close()
        
        if not user_session:
            return jsonify({'success': False, 'error': 'Sesión inválida o expirada'}), 401
        
        return jsonify({
            'success': True,
            'user': {
                'id': user_session['id'],
                'username': user_session['username'],
                'email': user_session['email'],
                'avatar_url': user_session['avatar_url'],
                'created_at': user_session['created_at']
            }
        })
    
    except Exception as e:
        print(f"❌ Error obteniendo perfil: {e}")
        return jsonify({'success': False, 'error': 'Error en el servidor'}), 500

# ==================== RUTAS EXISTENTES ====================

@app.route('/api/news', methods=['GET'])
def get_news():
    """Obtener todas las noticias"""
    conn = get_db_connection()
    news = conn.execute('''
        SELECT id, title, content, excerpt, image_url, 
               datetime(date_published) as date_published, author 
        FROM news 
        ORDER BY date_published DESC
    ''').fetchall()
    conn.close()
    
    news_list = []
    for item in news:
        news_list.append({
            'id': item[0],
            'title': item[1],
            'content': item[2],
            'excerpt': item[3],
            'image': item[4],
            'date': item[5],
            'author': item[6]
        })
    
    return jsonify(news_list)

@app.route('/api/forum/topics', methods=['GET'])
def get_forum_topics():
    """Obtener todos los temas del foro"""
    conn = get_db_connection()
    topics = conn.execute('''
        SELECT id, title, content, author, 
               datetime(date_created) as date_created, replies, views 
        FROM forum_topics 
        ORDER BY date_created DESC
    ''').fetchall()
    conn.close()
    
    topics_list = []
    for topic in topics:
        topics_list.append({
            'id': topic[0],
            'title': topic[1],
            'content': topic[2],
            'author': topic[3],
            'date': topic[4],
            'replies': topic[5],
            'views': topic[6]
        })
    
    return jsonify(topics_list)

@app.route('/api/forum/topics', methods=['POST', 'OPTIONS'])
def create_forum_topic():
    """Crear un nuevo tema en el foro"""
    if request.method == 'OPTIONS':
        return '', 200
        
    data = request.get_json()
    auth_header = request.headers.get('Authorization', '')
    
    if not auth_header.startswith('Bearer '):
        return jsonify({'success': False, 'error': 'Debes iniciar sesión para crear temas'}), 401
    
    session_token = auth_header.replace('Bearer ', '')
    
    if not data or not data.get('title') or not data.get('content'):
        return jsonify({'success': False, 'error': 'Título y contenido son requeridos'}), 400
    
    # Verificar sesión
    conn = get_db_connection()
    user_session = conn.execute('''
        SELECT u.id, u.username
        FROM users u
        JOIN user_sessions us ON u.id = us.user_id
        WHERE us.session_token = ? AND us.expires_at > CURRENT_TIMESTAMP
    ''', (session_token,)).fetchone()
    
    if not user_session:
        conn.close()
        return jsonify({'success': False, 'error': 'Sesión inválida'}), 401
    
    # Crear tema
    cursor = conn.execute('''
        INSERT INTO forum_topics (title, content, author, author_id) 
        VALUES (?, ?, ?, ?)
    ''', (data['title'], data['content'], user_session['username'], user_session['id']))
    
    topic_id = cursor.lastrowid
    conn.commit()
    conn.close()
    
    return jsonify({'success': True, 'id': topic_id, 'message': 'Tema creado exitosamente'})

# Ruta principal
@app.route('/')
def serve_frontend():
    return app.send_static_file('pagina.html')

# Servir archivos estáticos
@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory(app.static_folder, path)

# Manejo de errores
@app.errorhandler(404)
def not_found(e):
    return jsonify({'error': 'Endpoint no encontrado'}), 404

@app.errorhandler(500)
def internal_error(e):
    return jsonify({'error': 'Error interno del servidor'}), 500

if __name__ == '__main__':
    # Asegurar que el directorio existe
    if not os.path.exists('../frontend'):
        os.makedirs('../frontend')
    
    # Inicializar la base de datos
    print("🔄 Inicializando base de datos...")
    init_db()
    
    print("🎮 GameNova iniciando...")
    print("📍 URL: http://localhost:5000")
    print("👤 Sistema de registro activado")
    print("📊 API disponible en: http://localhost:5000/api/news")
    print("🔧 Modo debug: ACTIVADO")
    
    # Ejecutar la aplicación
    app.run(debug=True, host='0.0.0.0', port=5000, use_reloader=False)
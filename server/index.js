const express = require('express')
const cors = require('cors')
const path = require('path')
const fs = require('fs')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')
const multer = require('multer')
const crypto = require('crypto')
const AdmZip = require('adm-zip')
const uuidv4 = () => crypto.randomUUID()
const initSqlJs = require('sql.js')

const JWT_SECRET = 'oweb-dev-secret-key-2026'
const PORT = 3001
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads')
const TMP_DIR = path.join(__dirname, '..', 'tmp-uploads')
const DB_PATH = path.join(__dirname, 'oweb.db')

for (const dir of [UPLOADS_DIR, TMP_DIR]) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
}

const upload = multer({
  dest: TMP_DIR,
  limits: { fileSize: 50 * 1024 * 1024 }
})

let db

async function initDB() {
  const SQL = await initSqlJs()
  if (fs.existsSync(DB_PATH)) {
    db = new SQL.Database(fs.readFileSync(DB_PATH))
  } else {
    db = new SQL.Database()
  }

  db.run(`CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE,
    password TEXT,
    phone TEXT,
    role TEXT DEFAULT 'USER',
    createdAt TEXT
  )`)

  db.run(`CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    userId TEXT,
    name TEXT,
    description TEXT,
    isPublic INTEGER DEFAULT 0,
    size INTEGER DEFAULT 0,
    views INTEGER DEFAULT 0,
    likes INTEGER DEFAULT 0,
    createdAt TEXT,
    FOREIGN KEY(userId) REFERENCES users(id)
  )`)

  db.run(`CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    userId TEXT,
    title TEXT,
    content TEXT,
    type TEXT DEFAULT 'notification',
    read INTEGER DEFAULT 0,
    createdAt TEXT
  )`)

  saveDB()
}

function saveDB() {
  const data = db.export()
  fs.writeFileSync(DB_PATH, Buffer.from(data))
}

function dbRun(sql, params = []) {
  db.run(sql, params)
  saveDB()
}

function dbAll(sql, params = []) {
  const stmt = db.prepare(sql)
  if (params.length) stmt.bind(params)
  const rows = []
  while (stmt.step()) rows.push(stmt.getAsObject())
  stmt.free()
  return rows
}

function dbGet(sql, params = []) {
  return dbAll(sql, params)[0] || null
}

function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) return res.status(401).json({ error: '未登录' })

  try {
    req.user = jwt.verify(token, JWT_SECRET)
    next()
  } catch {
    return res.status(401).json({ error: 'token无效' })
  }
}

function adminMiddleware(req, res, next) {
  authMiddleware(req, res, () => {
    const user = dbGet('SELECT id, username, role FROM users WHERE id = ?', [req.user.id])
    if (!user || user.role !== 'ADMIN') return res.status(403).json({ error: '需要管理员权限' })
    req.user = user
    next()
  })
}

function normalizeSlug(value) {
  return String(value || '').trim()
}

function isValidSlug(value) {
  return /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/.test(value)
}

function isZipFile(file) {
  const name = file.originalname.toLowerCase()
  return name.endsWith('.zip') || file.mimetype === 'application/zip' || file.mimetype === 'application/x-zip-compressed'
}

function isHtmlFile(file) {
  return file.originalname.toLowerCase().endsWith('.html') || file.mimetype === 'text/html'
}

function assertInside(parent, target) {
  const parentPath = path.resolve(parent)
  const targetPath = path.resolve(target)
  if (targetPath !== parentPath && !targetPath.startsWith(parentPath + path.sep)) {
    throw new Error('压缩包包含非法路径')
  }
}

function extractZipSafely(zipPath, projectDir) {
  const zip = new AdmZip(zipPath)
  const entries = zip.getEntries()

  for (const entry of entries) {
    const entryName = entry.entryName.replace(/\\/g, '/')
    if (!entryName || entryName.includes('\0')) continue

    const targetPath = path.resolve(projectDir, entryName)
    assertInside(projectDir, targetPath)

    if (entry.isDirectory) {
      fs.mkdirSync(targetPath, { recursive: true })
      continue
    }

    fs.mkdirSync(path.dirname(targetPath), { recursive: true })
    fs.writeFileSync(targetPath, entry.getData())
  }

  ensureIndexAtRoot(projectDir)
}

function ensureIndexAtRoot(projectDir) {
  const rootIndex = path.join(projectDir, 'index.html')
  if (fs.existsSync(rootIndex)) return

  const nestedIndex = findFirstFile(projectDir, 'index.html')
  if (!nestedIndex) return

  const sourceRoot = path.dirname(nestedIndex)
  if (path.resolve(sourceRoot) === path.resolve(projectDir)) return

  copyDirectoryContents(sourceRoot, projectDir)
}

function findFirstFile(dir, fileName) {
  if (!fs.existsSync(dir)) return null

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isFile() && entry.name.toLowerCase() === fileName.toLowerCase()) return fullPath
    if (entry.isDirectory()) {
      const found = findFirstFile(fullPath, fileName)
      if (found) return found
    }
  }

  return null
}

function copyDirectoryContents(sourceDir, targetDir) {
  for (const entry of fs.readdirSync(sourceDir, { withFileTypes: true })) {
    const from = path.join(sourceDir, entry.name)
    const to = path.join(targetDir, entry.name)

    if (entry.isDirectory()) {
      fs.mkdirSync(to, { recursive: true })
      copyDirectoryContents(from, to)
    } else {
      fs.copyFileSync(from, to)
    }
  }
}

function getDirectorySize(dir) {
  if (!fs.existsSync(dir)) return 0

  return fs.readdirSync(dir, { withFileTypes: true }).reduce((total, entry) => {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) return total + getDirectorySize(fullPath)
    return total + fs.statSync(fullPath).size
  }, 0)
}

function getProjectDir(project) {
  return path.join(UPLOADS_DIR, project.userId, project.id)
}

function removeProjectFiles(project) {
  if (!project) return
  const dir = getProjectDir(project)
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true })
}

function makeProjectArchive(project) {
  const dir = getProjectDir(project)
  if (!fs.existsSync(dir)) return null

  const zip = new AdmZip()
  zip.addLocalFolder(dir)

  const tmpPath = path.join(TMP_DIR, `${project.name}-${Date.now()}.zip`)
  zip.writeZip(tmpPath)
  return tmpPath
}

function serveProjectBySlug(req, res, next, username, projectName) {
  const project = dbGet(
    `SELECT p.*, u.username
     FROM projects p
     JOIN users u ON p.userId = u.id
     WHERE u.username = ? AND p.name = ?`,
    [username, projectName]
  )

  if (!project) return res.status(404).send('项目不存在')

  const dir = getProjectDir(project)
  const indexPath = path.join(dir, 'index.html')
  if (!fs.existsSync(dir) || !fs.existsSync(indexPath)) {
    return res.status(404).send('项目没有可访问的 index.html')
  }

  if (req.method === 'GET' && (req.path === '/' || req.path === '' || req.path === '/index.html')) {
    dbRun('UPDATE projects SET views = COALESCE(views, 0) + 1 WHERE id = ?', [project.id])
  }

  const staticMiddleware = express.static(dir, { index: 'index.html', extensions: ['html'] })
  staticMiddleware(req, res, (err) => {
    if (err) return next(err)
    if (req.method === 'GET' || req.method === 'HEAD') return res.sendFile(indexPath)
    return next()
  })
}

const app = express()
app.use(cors())
app.use(express.json())

// Local path-based project hosting:
// http://localhost:3001/sites/kylinpoet/my-site
app.use('/sites/:username/:projectName', (req, res, next) => {
  serveProjectBySlug(req, res, next, req.params.username, req.params.projectName)
})

// Optional local subdomain-style hosting:
// http://kylinpoet.localhost:3001/my-site
app.use((req, res, next) => {
  const host = req.hostname || ''
  const labels = host.split('.')
  const isLocalSubdomain = labels.length >= 2 && labels[labels.length - 1] === 'localhost'
  const isOWebSubdomain = labels.length >= 3 && host.endsWith('.oweb.cn')

  if (!isLocalSubdomain && !isOWebSubdomain) return next()

  const username = labels[0]
  const parts = req.path.split('/').filter(Boolean)
  const projectName = parts[0]
  if (!username || !projectName || req.path.startsWith('/api')) return next()

  req.url = '/' + parts.slice(1).join('/')
  if (req.url === '/') req.url = '/'
  serveProjectBySlug(req, res, next, username, projectName)
})

// Auth
app.post('/api/auth/register', (req, res) => {
  const { username, password, phone } = req.body
  if (!username || !password) return res.status(400).json({ error: '用户名和密码必填' })
  if (!isValidSlug(username)) return res.status(400).json({ error: '用户名只能包含字母、数字、下划线和短横线' })

  const existing = dbGet('SELECT id FROM users WHERE username = ?', [username])
  if (existing) return res.status(400).json({ error: '用户名已存在' })

  const id = uuidv4()
  const hash = bcrypt.hashSync(password, 10)
  const now = new Date().toISOString()
  dbRun('INSERT INTO users (id, username, password, phone, role, createdAt) VALUES (?,?,?,?,?,?)', [id, username, hash, phone || '', 'USER', now])

  const token = jwt.sign({ id, username, role: 'USER' }, JWT_SECRET, { expiresIn: '24h' })
  res.json({ token, username, role: 'USER' })
})

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body
  const user = dbGet('SELECT * FROM users WHERE username = ?', [username])
  if (!user || !bcrypt.compareSync(password, user.password)) return res.status(400).json({ error: '用户名或密码错误' })

  const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '24h' })
  res.json({ token, username: user.username, role: user.role })
})

app.get('/api/auth/me', authMiddleware, (req, res) => {
  const user = dbGet('SELECT id, username, phone, role, createdAt FROM users WHERE id = ?', [req.user.id])
  if (!user) return res.status(404).json({ error: '用户不存在' })
  res.json({ user })
})

// Projects
app.get('/api/projects', authMiddleware, (req, res) => {
  const projects = dbAll('SELECT * FROM projects WHERE userId = ? ORDER BY createdAt DESC', [req.user.id])
  res.json({ projects })
})

app.post('/api/projects/upload', authMiddleware, upload.single('file'), (req, res) => {
  const name = normalizeSlug(req.body.name)
  const { description } = req.body

  if (!name || !req.file) return res.status(400).json({ error: '项目名和文件必填' })
  if (!isValidSlug(name)) return res.status(400).json({ error: '项目名称只能包含字母、数字、下划线和短横线' })

  const existing = dbGet('SELECT id FROM projects WHERE userId = ? AND name = ?', [req.user.id, name])
  if (existing) return res.status(400).json({ error: '项目名已存在' })

  const id = uuidv4()
  const projectDir = path.join(UPLOADS_DIR, req.user.id, id)
  fs.mkdirSync(projectDir, { recursive: true })

  try {
    if (isZipFile(req.file)) {
      extractZipSafely(req.file.path, projectDir)
    } else if (isHtmlFile(req.file)) {
      fs.copyFileSync(req.file.path, path.join(projectDir, 'index.html'))
    } else {
      throw new Error('仅支持上传 .html 文件或 .zip 压缩包')
    }

    if (!fs.existsSync(path.join(projectDir, 'index.html'))) {
      throw new Error('项目中必须包含 index.html')
    }

    const size = getDirectorySize(projectDir)
    const now = new Date().toISOString()
    dbRun(
      'INSERT INTO projects (id, userId, name, description, size, isPublic, createdAt) VALUES (?,?,?,?,?,?,?)',
      [id, req.user.id, name, description || '', size, 0, now]
    )

    res.json({ project: { id, name, description, size, isPublic: 0, createdAt: now } })
  } catch (err) {
    if (fs.existsSync(projectDir)) fs.rmSync(projectDir, { recursive: true, force: true })
    res.status(400).json({ error: err.message || '上传失败' })
  } finally {
    if (req.file?.path && fs.existsSync(req.file.path)) fs.rmSync(req.file.path, { force: true })
  }
})

app.delete('/api/projects/:id', authMiddleware, (req, res) => {
  const project = dbGet('SELECT * FROM projects WHERE id = ? AND userId = ?', [req.params.id, req.user.id])
  if (!project) return res.status(404).json({ error: '项目不存在' })

  dbRun('DELETE FROM projects WHERE id = ?', [req.params.id])
  removeProjectFiles(project)
  res.json({ ok: true })
})

app.patch('/api/projects/:id/visibility', authMiddleware, (req, res) => {
  const { isPublic } = req.body
  const project = dbGet('SELECT * FROM projects WHERE id = ? AND userId = ?', [req.params.id, req.user.id])
  if (!project) return res.status(404).json({ error: '项目不存在' })

  dbRun('UPDATE projects SET isPublic = ? WHERE id = ? AND userId = ?', [isPublic ? 1 : 0, req.params.id, req.user.id])
  res.json({ ok: true })
})

app.get('/api/projects/:id/download', authMiddleware, (req, res) => {
  const project = dbGet('SELECT * FROM projects WHERE id = ? AND userId = ?', [req.params.id, req.user.id])
  if (!project) return res.status(404).json({ error: '项目不存在' })

  const archivePath = makeProjectArchive(project)
  if (!archivePath) return res.status(404).json({ error: '文件不存在' })

  res.download(archivePath, `${project.name}.zip`, () => {
    if (fs.existsSync(archivePath)) fs.rmSync(archivePath, { force: true })
  })
})

// Square
app.get('/api/square', (req, res) => {
  const projects = dbAll(`
    SELECT p.*, u.username
    FROM projects p
    JOIN users u ON p.userId = u.id
    WHERE p.isPublic = 1
    ORDER BY p.createdAt DESC
  `)
  res.json({ projects })
})

// Profile
app.get('/api/profile', authMiddleware, (req, res) => {
  const user = dbGet('SELECT id, username, phone, role, createdAt FROM users WHERE id = ?', [req.user.id])
  const stats = dbGet('SELECT COUNT(*) as projectCount, COALESCE(SUM(size),0) as totalSize FROM projects WHERE userId = ?', [req.user.id])
  res.json({ user, projectCount: stats.projectCount, totalSize: stats.totalSize })
})

app.patch('/api/profile/password', authMiddleware, (req, res) => {
  const { currentPassword, newPassword } = req.body
  if (!currentPassword || !newPassword) return res.status(400).json({ error: '当前密码和新密码必填' })
  if (String(newPassword).length < 6) return res.status(400).json({ error: '新密码至少需要 6 位' })

  const user = dbGet('SELECT * FROM users WHERE id = ?', [req.user.id])
  if (!user) return res.status(404).json({ error: '用户不存在' })
  if (!bcrypt.compareSync(currentPassword, user.password)) return res.status(400).json({ error: '当前密码不正确' })

  const hash = bcrypt.hashSync(newPassword, 10)
  dbRun('UPDATE users SET password = ? WHERE id = ?', [hash, req.user.id])
  res.json({ ok: true })
})

// Messages
app.get('/api/messages', authMiddleware, (req, res) => {
  const messages = dbAll('SELECT * FROM messages WHERE userId = ? ORDER BY createdAt DESC', [req.user.id])
  res.json({ messages })
})

// Admin
app.get('/api/admin/stats', adminMiddleware, (req, res) => {
  const userStats = dbGet('SELECT COUNT(*) as userCount FROM users')
  const projectStats = dbGet('SELECT COUNT(*) as projectCount, COALESCE(SUM(size),0) as totalSize, COALESCE(SUM(views),0) as totalViews FROM projects')
  const publicStats = dbGet('SELECT COUNT(*) as publicCount FROM projects WHERE isPublic = 1')
  res.json({
    userCount: userStats.userCount,
    projectCount: projectStats.projectCount,
    publicCount: publicStats.publicCount,
    totalSize: projectStats.totalSize,
    totalViews: projectStats.totalViews
  })
})

app.get('/api/admin/users', adminMiddleware, (req, res) => {
  const users = dbAll(`
    SELECT u.id, u.username, u.phone, u.role, u.createdAt,
           COUNT(p.id) as projectCount,
           COALESCE(SUM(p.size), 0) as totalSize
    FROM users u
    LEFT JOIN projects p ON p.userId = u.id
    GROUP BY u.id
    ORDER BY u.createdAt DESC
  `)
  res.json({ users })
})

app.patch('/api/admin/users/:id/role', adminMiddleware, (req, res) => {
  const role = req.body.role === 'ADMIN' ? 'ADMIN' : 'USER'
  const user = dbGet('SELECT id FROM users WHERE id = ?', [req.params.id])
  if (!user) return res.status(404).json({ error: '用户不存在' })

  dbRun('UPDATE users SET role = ? WHERE id = ?', [role, req.params.id])
  res.json({ ok: true })
})

app.patch('/api/admin/users/:id/password', adminMiddleware, (req, res) => {
  const { password } = req.body
  if (!password) return res.status(400).json({ error: '新密码必填' })
  if (String(password).length < 6) return res.status(400).json({ error: '新密码至少需要 6 位' })

  const user = dbGet('SELECT id FROM users WHERE id = ?', [req.params.id])
  if (!user) return res.status(404).json({ error: '用户不存在' })

  const hash = bcrypt.hashSync(password, 10)
  dbRun('UPDATE users SET password = ? WHERE id = ?', [hash, req.params.id])
  res.json({ ok: true })
})

app.delete('/api/admin/users/:id', adminMiddleware, (req, res) => {
  if (req.params.id === req.user.id) return res.status(400).json({ error: '不能删除当前登录的管理员账号' })

  const user = dbGet('SELECT * FROM users WHERE id = ?', [req.params.id])
  if (!user) return res.status(404).json({ error: '用户不存在' })

  const projects = dbAll('SELECT * FROM projects WHERE userId = ?', [req.params.id])
  for (const project of projects) removeProjectFiles(project)

  dbRun('DELETE FROM messages WHERE userId = ?', [req.params.id])
  dbRun('DELETE FROM projects WHERE userId = ?', [req.params.id])
  dbRun('DELETE FROM users WHERE id = ?', [req.params.id])
  res.json({ ok: true })
})

app.get('/api/admin/projects', adminMiddleware, (req, res) => {
  const projects = dbAll(`
    SELECT p.*, u.username
    FROM projects p
    JOIN users u ON p.userId = u.id
    ORDER BY p.createdAt DESC
  `)
  res.json({ projects })
})

app.patch('/api/admin/projects/:id/visibility', adminMiddleware, (req, res) => {
  const project = dbGet('SELECT id FROM projects WHERE id = ?', [req.params.id])
  if (!project) return res.status(404).json({ error: '项目不存在' })

  dbRun('UPDATE projects SET isPublic = ? WHERE id = ?', [req.body.isPublic ? 1 : 0, req.params.id])
  res.json({ ok: true })
})

app.delete('/api/admin/projects/:id', adminMiddleware, (req, res) => {
  const project = dbGet('SELECT * FROM projects WHERE id = ?', [req.params.id])
  if (!project) return res.status(404).json({ error: '项目不存在' })

  dbRun('DELETE FROM projects WHERE id = ?', [req.params.id])
  removeProjectFiles(project)
  res.json({ ok: true })
})

app.post('/api/admin/messages', adminMiddleware, (req, res) => {
  const { userId, title, content } = req.body
  if (!userId || !title || !content) return res.status(400).json({ error: '用户、标题和内容必填' })

  const user = dbGet('SELECT id FROM users WHERE id = ?', [userId])
  if (!user) return res.status(404).json({ error: '用户不存在' })

  const id = uuidv4()
  dbRun(
    'INSERT INTO messages (id, userId, title, content, type, read, createdAt) VALUES (?,?,?,?,?,?,?)',
    [id, userId, title, content, 'notification', 0, new Date().toISOString()]
  )
  res.json({ ok: true })
})

// Seed default user
async function seedData() {
  const existing = dbGet('SELECT id, role FROM users WHERE username = ?', ['kylinpoet'])
  if (!existing) {
    const id = uuidv4()
    const hash = bcrypt.hashSync('22222x', 10)
    dbRun('INSERT INTO users (id, username, password, phone, role, createdAt) VALUES (?,?,?,?,?,?)', [id, 'kylinpoet', hash, '13812341740', 'ADMIN', '2026-04-02T00:00:00.000Z'])
    console.log('Seeded admin user: kylinpoet / 22222x')
    return
  }

  if (existing.role !== 'ADMIN') {
    dbRun('UPDATE users SET role = ? WHERE username = ?', ['ADMIN', 'kylinpoet'])
    console.log('Updated kylinpoet role to ADMIN')
  }
}

initDB()
  .then(() => {
    seedData()
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))
  })
  .catch((err) => {
    console.error('DB init failed:', err)
    process.exit(1)
  })

# OWeb Clone 技术说明

## 1. 本地访问为什么会出现 ERR_SSL_PROTOCOL_ERROR

之前控制台生成的访问链接是：

```text
https://kylinpoet.localhost:3001/project-name
```

但本地 Express 服务只监听普通 HTTP，没有配置 HTTPS 证书。浏览器用 HTTPS 去连 HTTP 服务时，就会报：

```text
ERR_SSL_PROTOCOL_ERROR
```

现在控制台链接改成了 HTTP：

```text
http://localhost:3001/sites/kylinpoet/project-name
```

后端也支持本地子域名风格访问：

```text
http://kylinpoet.localhost:3001/project-name
```

如果未来要在本地启用 HTTPS，需要给 Express 或反向代理配置本地证书，例如 mkcert 生成的证书；生产环境则一般由 Nginx/Caddy/云平台处理 HTTPS。

## 2. ZIP 上传和解压流程

上传接口：

```text
POST /api/projects/upload
```

流程：

1. `multer` 先把上传文件保存到 `tmp-uploads/`。
2. 后端判断文件类型：
   - `.zip`：使用 `adm-zip` 解压到 `uploads/{userId}/{projectId}/`
   - `.html`：保存为 `uploads/{userId}/{projectId}/index.html`
3. ZIP 解压时会检查每个 entry 的目标路径，防止 `../` 这类 Zip Slip 路径穿越。
4. 解压完成后必须存在 `index.html`。
5. 如果 `index.html` 在 ZIP 的内层目录中，比如 `dist/index.html`，系统会把 `dist/` 内的内容复制到项目根目录。
6. 上传成功后，数据库记录项目的 slug、描述、大小、公开状态和创建时间。

## 3. 静态站点如何被访问

当前本地推荐访问格式：

```text
http://localhost:3001/sites/{username}/{projectName}
```

例如：

```text
http://localhost:3001/sites/kylinpoet/my-site
```

后端会根据 `{username}` 和 `{projectName}` 查询数据库：

```sql
SELECT p.*, u.username
FROM projects p
JOIN users u ON p.userId = u.id
WHERE u.username = ? AND p.name = ?
```

找到项目后，把对应目录作为静态目录：

```text
uploads/{userId}/{projectId}/
```

然后通过 `express.static()` 输出 HTML、CSS、JS、图片等文件。如果访问的是 SPA 路由，找不到具体文件时会回退到 `index.html`。

## 4. 根据账号创建子域名，在生产环境怎么实现

以这个需求为例：

```text
kylinpoet.oweb.cn/my-site
```

完整链路通常分为四层：

### DNS 层

配置一条 wildcard DNS：

```text
*.oweb.cn  A      服务器 IP
```

或：

```text
*.oweb.cn  CNAME  your-platform.example.com
```

这样 `kylinpoet.oweb.cn`、`alice.oweb.cn`、`demo.oweb.cn` 都会解析到同一台服务器或同一个负载均衡入口。

### HTTPS 层

生产环境需要 wildcard 证书：

```text
*.oweb.cn
```

一般由 Caddy、Nginx + Let's Encrypt、Cloudflare、Vercel、Render 等平台处理。

### 反向代理层

Nginx/Caddy 接收所有子域名请求，把请求转发给 Node 服务：

```text
https://kylinpoet.oweb.cn/my-site
        ↓
Nginx/Caddy
        ↓
http://127.0.0.1:3001/my-site
```

转发时保留 `Host` 头：

```text
Host: kylinpoet.oweb.cn
```

### 应用层

Node 服务读取请求 Host：

```js
const host = req.hostname // kylinpoet.oweb.cn
const username = host.split('.')[0] // kylinpoet
```

再读取路径第一段：

```text
/my-site/assets/app.js
```

得到：

```text
projectName = my-site
filePath = assets/app.js
```

然后查询数据库：

```text
username + projectName -> projectId -> uploads/{userId}/{projectId}
```

最后从对应目录返回文件。

## 5. 子域名路径模式的一个重要细节

如果访问地址是：

```text
kylinpoet.oweb.cn/my-site
```

那么项目里的资源最好使用相对路径：

```html
<link rel="stylesheet" href="./assets/style.css">
```

不要使用根路径：

```html
<link rel="stylesheet" href="/assets/style.css">
```

因为 `/assets/style.css` 会被浏览器请求为：

```text
kylinpoet.oweb.cn/assets/style.css
```

它会丢掉 `/my-site` 这一段路径。

如果要让所有构建产物都能使用根路径 `/assets/...`，更理想的产品形态是给每个项目独立域名，例如：

```text
my-site.kylinpoet.oweb.cn
```

或：

```text
my-site--kylinpoet.oweb.cn
```

这样项目根目录就是 `/`，构建工具默认生成的 `/assets/...` 就可以直接工作。

## 6. 后台管理功能

管理员账号：

```text
用户名：kylinpoet
密码：22222x
角色：ADMIN
```

后台入口：

```text
http://localhost:5173/admin
```

后台能力：

- 查看平台统计：用户数、项目数、公开项目数、总空间
- 用户管理：查看用户、修改角色、删除用户
- 项目管理：查看全部项目、切换公开状态、删除项目、打开项目
- 站内信：给指定用户发送通知

后端管理员接口统一使用：

```text
/api/admin/*
```

并通过 `adminMiddleware` 校验 JWT 和数据库中的 `role = 'ADMIN'`。

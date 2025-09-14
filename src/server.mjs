
import http from 'http';
import url from 'url';
import querystring from 'querystring';

// Генерація HTML сторінок
function generateHTML(title, heading, content) {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>${title}</title>
  </head>
  <body>
    <h1>${heading}</h1>
    <p>${content}</p>
  </body>
</html>`;
}

function generateErrorHTML(statusCode, message) {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Error ${statusCode}</title>
  </head>
  <body>
    <h1>Error ${statusCode}</h1>
    <p>${message}</p>
  </body>
</html>`;
}

function generateFormSubmittedHTML(name, email) {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Form Submitted</title>
  </head>
  <body>
    <h1>Form Submitted</h1>
    <p>Name: ${name}</p>
    <p>Email: ${email}</p>
  </body>
</html>`;
}

function setSecurityHeaders(res, htmlContent) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Content-Length', Buffer.byteLength(htmlContent, 'utf8'));
  res.setHeader('X-Content-Type-Options', 'nosniff');
}

// Обробка GET запитів
function handleGetRequest(pathname, res) {
  let htmlContent;
  
  switch (pathname) {
    case '/':
      htmlContent = generateHTML('Home', 'Home', 'Welcome to the Home Page');
      setSecurityHeaders(res, htmlContent);
      res.writeHead(200);
      res.end(htmlContent);
      break;
    case '/about':
      htmlContent = generateHTML('About', 'About', 'Learn more about us');
      setSecurityHeaders(res, htmlContent);
      res.writeHead(200);
      res.end(htmlContent);
      break;
    case '/contact':
      htmlContent = generateHTML('Contact', 'Contact', 'Get in touch');
      setSecurityHeaders(res, htmlContent);
      res.writeHead(200);
      res.end(htmlContent);
      break;
    default:
      htmlContent = generateErrorHTML(404, 'Page Not Found');
      setSecurityHeaders(res, htmlContent);
      res.writeHead(404);
      res.end(htmlContent);
      break;
  }
}

// Обробка POST запитів
function handlePostRequest(pathname, req, res) {
  if (pathname === '/submit') {
    let body = '';
    
    req.on('data', chunk => {
      body += chunk.toString();
    });
    
    req.on('end', () => {
      try {
        const parsedData = querystring.parse(body);
        const name = parsedData.name || '';
        const email = parsedData.email || '';
        
        // Валідація даних
        if (!name.trim() || !email.trim()) {
          const htmlContent = generateErrorHTML(400, 'Invalid form data');
          setSecurityHeaders(res, htmlContent);
          res.writeHead(400);
          res.end(htmlContent);
          return;
        }
        
        const htmlContent = generateFormSubmittedHTML(name, email);
        setSecurityHeaders(res, htmlContent);
        res.writeHead(200);
        res.end(htmlContent);
      } catch (error) {
        const htmlContent = generateErrorHTML(500, 'Server Error');
        setSecurityHeaders(res, htmlContent);
        res.writeHead(500);
        res.end(htmlContent);
      }
    });
  } else {
    const htmlContent = generateErrorHTML(404, 'Page Not Found');
    setSecurityHeaders(res, htmlContent);
    res.writeHead(404);
    res.end(htmlContent);
  }
}

// Створюємо HTTP сервер
const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;
  
  try {
    if (method === 'GET') {
      handleGetRequest(pathname, res);
    } else if (method === 'POST') {
      handlePostRequest(pathname, req, res);
    } else {

      const htmlContent = generateErrorHTML(405, 'Method Not Allowed');
      setSecurityHeaders(res, htmlContent);
      res.writeHead(405);
      res.end(htmlContent);
    }
  } catch (error) {
    const htmlContent = generateErrorHTML(500, 'Server Error');
    setSecurityHeaders(res, htmlContent);
    res.writeHead(500);
    res.end(htmlContent);
  }
});

// Запускаємо сервер на порту 3000
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export {server};

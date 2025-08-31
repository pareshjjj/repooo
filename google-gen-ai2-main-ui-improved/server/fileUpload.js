// Custom file upload system
// This replaces third-party libraries like Multer

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

class CustomFileUpload {
  constructor() {
    this.uploadDir = path.join(process.cwd(), 'uploads');
    this.maxFileSize = 10 * 1024 * 1024; // 10MB
    this.allowedTypes = {
      image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
      audio: ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/aac'],
      document: ['application/pdf', 'text/plain', 'application/msword']
    };
    
    // Ensure upload directory exists
    this.ensureUploadDir();
  }

  ensureUploadDir() {
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  // Parse multipart form data
  parseMultipartData(req) {
    return new Promise((resolve, reject) => {
      let body = '';
      const files = [];
      const fields = {};
      
      req.on('data', chunk => {
        body += chunk.toString();
      });

      req.on('end', () => {
        try {
          // Simple multipart parsing (in production, use a proper parser)
          const boundary = req.headers['content-type'].split('boundary=')[1];
          const parts = body.split('--' + boundary);
          
          for (const part of parts) {
            if (part.includes('Content-Disposition: form-data')) {
              const lines = part.split('\r\n');
              let name = '';
              let filename = '';
              let contentType = '';
              let data = '';
              
              for (let i = 0; i < lines.length; i++) {
                const line = lines[i];
                
                if (line.startsWith('Content-Disposition: form-data')) {
                  const nameMatch = line.match(/name="([^"]+)"/);
                  const filenameMatch = line.match(/filename="([^"]+)"/);
                  
                  if (nameMatch) name = nameMatch[1];
                  if (filenameMatch) filename = filenameMatch[1];
                }
                
                if (line.startsWith('Content-Type:')) {
                  contentType = line.split(': ')[1];
                }
                
                if (line === '' && i < lines.length - 1) {
                  // Data starts after empty line
                  data = lines.slice(i + 1).join('\r\n').trim();
                  break;
                }
              }
              
              if (filename) {
                // This is a file
                const file = this.processFile(filename, contentType, data);
                if (file) files.push(file);
              } else if (name) {
                // This is a field
                fields[name] = data;
              }
            }
          }
          
          resolve({ files, fields });
        } catch (error) {
          reject(error);
        }
      });
    });
  }

  // Process uploaded file
  processFile(filename, contentType, data) {
    try {
      // Validate file type
      const fileType = this.getFileType(contentType);
      if (!fileType) {
        console.warn(`Unsupported file type: ${contentType}`);
        return null;
      }

      // Validate file size
      if (data.length > this.maxFileSize) {
        console.warn(`File too large: ${filename}`);
        return null;
      }

      // Generate unique filename
      const fileId = crypto.randomBytes(16).toString('hex');
      const extension = path.extname(filename);
      const newFilename = `${fileId}${extension}`;
      const filePath = path.join(this.uploadDir, newFilename);

      // Save file
      fs.writeFileSync(filePath, data);

      return {
        originalName: filename,
        filename: newFilename,
        path: filePath,
        size: data.length,
        mimetype: contentType,
        type: fileType
      };
    } catch (error) {
      console.error('Error processing file:', error);
      return null;
    }
  }

  // Get file type from MIME type
  getFileType(mimetype) {
    for (const [type, mimeTypes] of Object.entries(this.allowedTypes)) {
      if (mimeTypes.includes(mimetype)) {
        return type;
      }
    }
    return null;
  }

  // Get file type from filename
  getFileTypeFromName(filename) {
    const ext = path.extname(filename).toLowerCase();
    const extMap = {
      '.jpg': 'image', '.jpeg': 'image', '.png': 'image', '.gif': 'image', '.webp': 'image',
      '.mp3': 'audio', '.wav': 'audio', '.m4a': 'audio', '.aac': 'audio',
      '.pdf': 'document', '.txt': 'document', '.doc': 'document'
    };
    return extMap[ext] || 'unknown';
  }

  // Clean up file
  cleanupFile(filePath) {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log(`Cleaned up file: ${filePath}`);
      }
    } catch (error) {
      console.error('Error cleaning up file:', error);
    }
  }

  // Middleware for handling file uploads
  handleUpload(maxFiles = 10) {
    return async (req, res, next) => {
      try {
        if (req.headers['content-type']?.includes('multipart/form-data')) {
          const { files, fields } = await this.parseMultipartData(req);
          
          // Limit number of files
          if (files.length > maxFiles) {
            return res.status(400).json({ message: `Maximum ${maxFiles} files allowed` });
          }
          
          req.files = files;
          req.body = { ...req.body, ...fields };
        }
        
        next();
      } catch (error) {
        console.error('File upload error:', error);
        res.status(400).json({ message: 'File upload failed' });
      }
    };
  }
}

export const fileUpload = new CustomFileUpload();
export const handleUpload = fileUpload.handleUpload.bind(fileUpload);
export const cleanupFile = fileUpload.cleanupFile.bind(fileUpload);
export const getFileType = fileUpload.getFileTypeFromName.bind(fileUpload);

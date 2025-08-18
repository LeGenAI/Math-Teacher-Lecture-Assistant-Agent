import crypto from 'crypto';
import path from 'path';
import fs from 'fs';

export class SecurityValidator {
  private static readonly ALLOWED_MIME_TYPES = ['application/pdf'];
  private static readonly MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
  private static readonly PDF_MAGIC_BYTES = Buffer.from([0x25, 0x50, 0x44, 0x46]); // %PDF
  
  /**
   * Validate file upload security
   */
  static validateFileUpload(file: File, buffer: Buffer): ValidationResult {
    const errors: string[] = [];
    
    // Check file size
    if (file.size > this.MAX_FILE_SIZE) {
      errors.push(`File size exceeds maximum allowed size of ${this.MAX_FILE_SIZE / (1024 * 1024)}MB`);
    }
    
    // Check MIME type
    if (!this.ALLOWED_MIME_TYPES.includes(file.type)) {
      errors.push('Invalid file type. Only PDF files are allowed');
    }
    
    // Check file extension
    const fileExtension = path.extname(file.name).toLowerCase();
    if (fileExtension !== '.pdf') {
      errors.push('Invalid file extension. Only .pdf files are allowed');
    }
    
    // Check magic bytes (file signature)
    if (!this.validatePDFSignature(buffer)) {
      errors.push('Invalid PDF file format or corrupted file');
    }
    
    // Check for malicious content
    const maliciousCheck = this.scanForMaliciousContent(buffer, file.name);
    if (maliciousCheck.length > 0) {
      errors.push(...maliciousCheck);
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings: []
    };
  }
  
  /**
   * Validate PDF file signature
   */
  private static validatePDFSignature(buffer: Buffer): boolean {
    if (buffer.length < 4) return false;
    
    // Check for PDF magic bytes at the beginning
    const header = buffer.slice(0, 4);
    return header.equals(this.PDF_MAGIC_BYTES);
  }
  
  /**
   * Scan for potentially malicious content
   */
  private static scanForMaliciousContent(buffer: Buffer, filename: string): string[] {
    const warnings: string[] = [];
    
    // Check for suspicious filename patterns
    const suspiciousPatterns = [
      /\.\./,           // Path traversal
      /[<>"|*?]/,       // Invalid filename characters
      /\.(exe|bat|cmd|scr|js|vbs|ps1)$/i,  // Executable extensions
      /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i  // Reserved Windows names
    ];
    
    for (const pattern of suspiciousPatterns) {
      if (pattern.test(filename)) {
        warnings.push('Suspicious filename pattern detected');
        break;
      }
    }
    
    // Check for embedded JavaScript (basic check)
    const content = buffer.toString('ascii');
    if (content.includes('/JavaScript') || content.includes('/JS')) {
      warnings.push('PDF contains JavaScript - review carefully');
    }
    
    // Check for external links (basic check)
    if (content.includes('/URI') || content.includes('http')) {
      // This is informational, not necessarily malicious
    }
    
    return warnings;
  }
  
  /**
   * Generate secure filename
   */
  static generateSecureFilename(originalName: string): string {
    // Remove path components and dangerous characters
    const baseName = path.basename(originalName)
      .replace(/[^a-zA-Z0-9\-_\.\s]/g, '')
      .replace(/\s+/g, '_')
      .substring(0, 100); // Limit length
    
    const timestamp = Date.now();
    const randomString = crypto.randomBytes(8).toString('hex');
    const extension = path.extname(baseName).toLowerCase();
    const nameWithoutExt = path.basename(baseName, extension);
    
    return `${timestamp}_${randomString}_${nameWithoutExt}${extension}`;
  }
  
  /**
   * Validate file path security
   */
  static validateFilePath(filePath: string, allowedBaseDir: string): boolean {
    try {
      const resolvedPath = path.resolve(filePath);
      const resolvedBaseDir = path.resolve(allowedBaseDir);
      
      // Ensure the file path is within the allowed directory
      return resolvedPath.startsWith(resolvedBaseDir);
    } catch {
      return false;
    }
  }
  
  /**
   * Sanitize user input
   */
  static sanitizeInput(input: string, maxLength: number = 255): string {
    if (typeof input !== 'string') return '';
    
    return input
      .trim()
      .substring(0, maxLength)
      .replace(/[<>\"'&]/g, '') // Remove potentially dangerous characters
      .replace(/\s+/g, ' '); // Normalize whitespace
  }
  
  /**
   * Validate and sanitize tags
   */
  static sanitizeTags(tags: string[]): string[] {
    if (!Array.isArray(tags)) return [];
    
    return tags
      .filter(tag => typeof tag === 'string')
      .map(tag => this.sanitizeInput(tag, 50))
      .filter(tag => tag.length > 0)
      .slice(0, 10); // Limit number of tags
  }
  
  /**
   * Rate limiting check (basic implementation)
   */
  static checkRateLimit(identifier: string, maxRequests: number = 10, windowMs: number = 60000): boolean {
    const key = `rate_limit_${identifier}`;
    const now = Date.now();
    
    if (!global.rateLimitStore) {
      global.rateLimitStore = new Map();
    }
    
    const store = global.rateLimitStore;
    const record = store.get(key);
    
    if (!record) {
      store.set(key, { count: 1, resetTime: now + windowMs });
      return true;
    }
    
    if (now > record.resetTime) {
      store.set(key, { count: 1, resetTime: now + windowMs });
      return true;
    }
    
    if (record.count >= maxRequests) {
      return false;
    }
    
    record.count++;
    return true;
  }
  
  /**
   * Hash file content for duplicate detection
   */
  static generateFileHash(buffer: Buffer): string {
    return crypto.createHash('sha256').update(buffer).digest('hex');
  }
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Middleware for request security
 */
export class RequestSecurityMiddleware {
  /**
   * Validate Content-Type header for file uploads
   */
  static validateContentType(request: any): boolean {
    const contentType = request.headers.get('content-type');
    return contentType && contentType.includes('multipart/form-data');
  }
  
  /**
   * Check for suspicious request headers
   */
  static validateHeaders(request: any): string[] {
    const warnings: string[] = [];
    const headers = request.headers;
    
    // Check for potential XSS attempts in headers
    const suspiciousHeaders = ['x-forwarded-for', 'user-agent', 'referer'];
    
    for (const headerName of suspiciousHeaders) {
      const headerValue = headers.get(headerName);
      if (headerValue && /<script|javascript:|data:/i.test(headerValue)) {
        warnings.push(`Suspicious content in ${headerName} header`);
      }
    }
    
    return warnings;
  }
}

/**
 * Database security utilities
 */
export class DatabaseSecurity {
  /**
   * Escape SQL-like characters for search queries
   */
  static escapeSearchQuery(query: string): string {
    if (typeof query !== 'string') return '';
    
    return query
      .replace(/[%_]/g, '\\$&') // Escape SQL wildcards
      .replace(/['"]/g, '') // Remove quotes
      .trim()
      .substring(0, 100); // Limit length
  }
  
  /**
   * Validate database field values
   */
  static validateFieldValue(fieldName: string, value: any): ValidationResult {
    const errors: string[] = [];
    
    switch (fieldName) {
      case 'title':
        if (!value || typeof value !== 'string' || value.trim().length === 0) {
          errors.push('Title is required');
        } else if (value.length > 255) {
          errors.push('Title must be less than 255 characters');
        }
        break;
        
      case 'description':
        if (value && typeof value === 'string' && value.length > 1000) {
          errors.push('Description must be less than 1000 characters');
        }
        break;
        
      case 'subject':
        const validSubjects = ['Mathematics', 'Science', 'English', 'Social Studies'];
        if (value && !validSubjects.includes(value)) {
          errors.push('Invalid subject');
        }
        break;
        
      case 'grade_level':
        const validGrades = ['Elementary', 'Middle School', 'High School'];
        if (value && !validGrades.includes(value)) {
          errors.push('Invalid grade level');
        }
        break;
        
      case 'difficulty_level':
        const validDifficulties = ['beginner', 'intermediate', 'advanced'];
        if (value && !validDifficulties.includes(value)) {
          errors.push('Invalid difficulty level');
        }
        break;
        
      case 'duration_minutes':
        if (value !== undefined && (typeof value !== 'number' || value < 1 || value > 300)) {
          errors.push('Duration must be between 1 and 300 minutes');
        }
        break;
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings: []
    };
  }
}

// Global types
declare global {
  var rateLimitStore: Map<string, { count: number; resetTime: number }> | undefined;
}
import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import { headers } from 'next/headers';

// Serve uploaded files dynamically
export async function GET(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  try {
    const filePath = params.path.join('/');
    
    // Security: Only allow serving files from uploads directory
    if (!filePath.startsWith('pdfs/uploads/') && !filePath.startsWith('uploads/')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    
    // Clean the path to remove any potential security issues
    const cleanPath = filePath.replace(/\.\./g, '').replace(/\/+/g, '/');
    
    // Construct the full file path
    let fullPath: string;
    if (cleanPath.startsWith('pdfs/uploads/')) {
      fullPath = path.join(process.cwd(), 'public', cleanPath);
    } else if (cleanPath.startsWith('uploads/')) {
      fullPath = path.join(process.cwd(), 'public/pdfs', cleanPath);
    } else {
      return NextResponse.json({ error: 'Invalid path' }, { status: 400 });
    }
    
    // Check if file exists
    if (!fs.existsSync(fullPath)) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }
    
    // Get file stats
    const stats = fs.statSync(fullPath);
    if (!stats.isFile()) {
      return NextResponse.json({ error: 'Not a file' }, { status: 400 });
    }
    
    // Read file
    const fileBuffer = fs.readFileSync(fullPath);
    
    // Determine content type
    const ext = path.extname(fullPath).toLowerCase();
    let contentType = 'application/octet-stream';
    
    switch (ext) {
      case '.pdf':
        contentType = 'application/pdf';
        break;
      case '.png':
        contentType = 'image/png';
        break;
      case '.jpg':
      case '.jpeg':
        contentType = 'image/jpeg';
        break;
      case '.gif':
        contentType = 'image/gif';
        break;
      case '.svg':
        contentType = 'image/svg+xml';
        break;
    }
    
    // Set headers for proper PDF display
    const responseHeaders = new Headers();
    responseHeaders.set('Content-Type', contentType);
    responseHeaders.set('Content-Length', stats.size.toString());
    responseHeaders.set('Cache-Control', 'public, max-age=86400'); // 24 hours
    responseHeaders.set('Accept-Ranges', 'bytes');
    
    // CORS headers for PDF.js
    responseHeaders.set('Access-Control-Allow-Origin', '*');
    responseHeaders.set('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    responseHeaders.set('Access-Control-Allow-Headers', 'Range, Content-Type');
    
    // Handle range requests for PDF streaming
    const range = request.headers.get('range');
    if (range) {
      const parts = range.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : stats.size - 1;
      const chunksize = (end - start) + 1;
      
      const chunk = fileBuffer.slice(start, end + 1);
      
      responseHeaders.set('Content-Range', `bytes ${start}-${end}/${stats.size}`);
      responseHeaders.set('Content-Length', chunksize.toString());
      
      return new NextResponse(chunk, {
        status: 206,
        headers: responseHeaders
      });
    }
    
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: responseHeaders
    });
    
  } catch (error) {
    console.error('File serving error:', error);
    return NextResponse.json({
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// Handle preflight requests
export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
      'Access-Control-Allow-Headers': 'Range, Content-Type',
      'Access-Control-Max-Age': '86400',
    },
  });
}
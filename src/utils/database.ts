import { Database } from 'sqlite3';
import path from 'path';
import fs from 'fs';

// Database path
const dbPath = path.join(process.cwd(), 'data', 'mathpedia.sqlite');

// Ensure data directory exists
const dataDir = path.dirname(dbPath);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Database interface types
export interface LectureMaterial {
  id?: number;
  title: string;
  description?: string;
  file_name: string;
  file_path: string;
  file_size: number;
  mime_type?: string;
  tags?: string[]; // Will be stored as JSON string in DB
  subject?: string;
  grade_level?: string;
  duration_minutes?: number;
  difficulty_level?: 'beginner' | 'intermediate' | 'advanced';
  is_active?: boolean;
  created_by: string;
  created_at?: string;
  updated_at?: string;
  last_accessed_at?: string;
  access_count?: number;
  version?: number;
}

export interface MaterialCategory {
  id?: number;
  name: string;
  description?: string;
  color_code?: string;
  created_at?: string;
}

class DatabaseManager {
  private db: Database | null = null;
  private initialized: Promise<void> | null = null;

  constructor() {
    this.initialized = this.init();
  }

  private async init(): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      this.db = new Database(dbPath, (err) => {
        if (err) {
          console.error('Database connection error:', err);
          reject(err);
          return;
        }
        
        this.createTables().then(resolve).catch(reject);
      });
    });
  }

  private async ensureInitialized(): Promise<void> {
    if (this.initialized) {
      await this.initialized;
    }
  }

  private async createTables(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    const tables = [
      // Lecture Materials Table
      `CREATE TABLE IF NOT EXISTS lecture_materials (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        file_name VARCHAR(255) NOT NULL,
        file_path VARCHAR(500) NOT NULL,
        file_size INTEGER NOT NULL,
        mime_type VARCHAR(100) DEFAULT 'application/pdf',
        tags TEXT,
        subject VARCHAR(100),
        grade_level VARCHAR(50),
        duration_minutes INTEGER,
        difficulty_level TEXT CHECK(difficulty_level IN ('beginner', 'intermediate', 'advanced')),
        is_active BOOLEAN DEFAULT true,
        created_by VARCHAR(100) NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        last_accessed_at DATETIME,
        access_count INTEGER DEFAULT 0,
        version INTEGER DEFAULT 1
      )`,
      
      // Material Categories Table
      `CREATE TABLE IF NOT EXISTS material_categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name VARCHAR(100) NOT NULL UNIQUE,
        description TEXT,
        color_code VARCHAR(7) DEFAULT '#3B82F6',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,
      
      // Many-to-many relationship table
      `CREATE TABLE IF NOT EXISTS material_category_relations (
        material_id INTEGER,
        category_id INTEGER,
        PRIMARY KEY (material_id, category_id),
        FOREIGN KEY (material_id) REFERENCES lecture_materials(id) ON DELETE CASCADE,
        FOREIGN KEY (category_id) REFERENCES material_categories(id) ON DELETE CASCADE
      )`,

      // Create indexes
      `CREATE INDEX IF NOT EXISTS idx_materials_title ON lecture_materials(title)`,
      `CREATE INDEX IF NOT EXISTS idx_materials_subject ON lecture_materials(subject)`,
      `CREATE INDEX IF NOT EXISTS idx_materials_grade_level ON lecture_materials(grade_level)`,
      `CREATE INDEX IF NOT EXISTS idx_materials_created_by ON lecture_materials(created_by)`,
      `CREATE INDEX IF NOT EXISTS idx_materials_created_at ON lecture_materials(created_at)`
    ];

    for (const tableSQL of tables) {
      await this.run(tableSQL);
    }

    // Insert default categories
    await this.insertDefaultCategories();
  }

  private async insertDefaultCategories(): Promise<void> {
    const defaultCategories = [
      { name: 'Mathematics', description: 'Mathematical concepts and problems', color_code: '#3B82F6' },
      { name: 'Elementary', description: 'Elementary level materials', color_code: '#10B981' },
      { name: 'Multiplication', description: 'Multiplication related topics', color_code: '#8B5CF6' },
      { name: 'Division', description: 'Division related topics', color_code: '#F59E0B' },
      { name: 'Fractions', description: 'Fractions and decimal concepts', color_code: '#EF4444' },
      { name: 'Geometry', description: 'Shapes, area, and perimeter', color_code: '#06B6D4' }
    ];

    for (const category of defaultCategories) {
      try {
        await this.run(
          `INSERT OR IGNORE INTO material_categories (name, description, color_code) VALUES (?, ?, ?)`,
          [category.name, category.description, category.color_code]
        );
      } catch (error) {
        // Ignore duplicate entries
      }
    }
  }

  private run(sql: string, params: any[] = []): Promise<any> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      this.db.run(sql, params, function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ id: this.lastID, changes: this.changes });
        }
      });
    });
  }

  private get(sql: string, params: any[] = []): Promise<any> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      this.db.get(sql, params, (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  private all(sql: string, params: any[] = []): Promise<any[]> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      this.db.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows || []);
        }
      });
    });
  }

  // CRUD Operations for Lecture Materials
  async createMaterial(material: Omit<LectureMaterial, 'id'>): Promise<number> {
    await this.ensureInitialized();
    const tagsJson = material.tags ? JSON.stringify(material.tags) : null;
    
    const result = await this.run(
      `INSERT INTO lecture_materials 
       (title, description, file_name, file_path, file_size, mime_type, tags, 
        subject, grade_level, duration_minutes, difficulty_level, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        material.title, material.description || null, material.file_name,
        material.file_path, material.file_size, material.mime_type || 'application/pdf',
        tagsJson, material.subject || null, material.grade_level || null,
        material.duration_minutes || null, material.difficulty_level || null,
        material.created_by
      ]
    );
    
    return result.id;
  }

  async getAllMaterials(): Promise<LectureMaterial[]> {
    await this.ensureInitialized();
    const materials = await this.all(
      `SELECT * FROM lecture_materials WHERE is_active = true ORDER BY created_at DESC`
    );
    
    return materials.map(this.parseMaterial);
  }

  async getMaterialById(id: number): Promise<LectureMaterial | null> {
    await this.ensureInitialized();
    const material = await this.get(
      `SELECT * FROM lecture_materials WHERE id = ? AND is_active = true`,
      [id]
    );
    
    return material ? this.parseMaterial(material) : null;
  }

  async getMaterialByPath(filePath: string): Promise<LectureMaterial | null> {
    await this.ensureInitialized();
    const material = await this.get(
      `SELECT * FROM lecture_materials WHERE file_path = ? AND is_active = true`,
      [filePath]
    );
    
    return material ? this.parseMaterial(material) : null;
  }

  async updateMaterial(id: number, updates: Partial<LectureMaterial>): Promise<boolean> {
    await this.ensureInitialized();
    const updateFields: string[] = [];
    const updateValues: any[] = [];
    
    Object.entries(updates).forEach(([key, value]) => {
      if (key !== 'id' && value !== undefined) {
        updateFields.push(`${key} = ?`);
        if (key === 'tags' && Array.isArray(value)) {
          updateValues.push(JSON.stringify(value));
        } else {
          updateValues.push(value);
        }
      }
    });
    
    if (updateFields.length === 0) return false;
    
    updateFields.push('updated_at = CURRENT_TIMESTAMP');
    updateValues.push(id);
    
    const result = await this.run(
      `UPDATE lecture_materials SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );
    
    return result.changes > 0;
  }

  async deleteMaterial(id: number): Promise<boolean> {
    await this.ensureInitialized();
    // Soft delete - set is_active to false
    const result = await this.run(
      `UPDATE lecture_materials SET is_active = false, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [id]
    );
    
    return result.changes > 0;
  }

  async incrementAccessCount(id: number): Promise<void> {
    await this.ensureInitialized();
    await this.run(
      `UPDATE lecture_materials 
       SET access_count = access_count + 1, last_accessed_at = CURRENT_TIMESTAMP 
       WHERE id = ?`,
      [id]
    );
  }

  async searchMaterials(query: string, filters: any = {}): Promise<LectureMaterial[]> {
    await this.ensureInitialized();
    let sql = `SELECT * FROM lecture_materials WHERE is_active = true`;
    const params: any[] = [];
    
    if (query) {
      sql += ` AND (title LIKE ? OR description LIKE ? OR tags LIKE ?)`;
      const searchTerm = `%${query}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }
    
    if (filters.subject) {
      sql += ` AND subject = ?`;
      params.push(filters.subject);
    }
    
    if (filters.grade_level) {
      sql += ` AND grade_level = ?`;
      params.push(filters.grade_level);
    }
    
    if (filters.difficulty_level) {
      sql += ` AND difficulty_level = ?`;
      params.push(filters.difficulty_level);
    }
    
    sql += ` ORDER BY access_count DESC, created_at DESC`;
    
    const materials = await this.all(sql, params);
    return materials.map(this.parseMaterial);
  }

  // Category operations
  async getAllCategories(): Promise<MaterialCategory[]> {
    await this.ensureInitialized();
    return await this.all(`SELECT * FROM material_categories ORDER BY name`);
  }

  private parseMaterial(row: any): LectureMaterial {
    return {
      ...row,
      tags: row.tags ? JSON.parse(row.tags) : [],
      is_active: Boolean(row.is_active)
    };
  }

  // Migration method to import existing PDF files
  async migrateExistingPDFs(pdfFiles: any[]): Promise<void> {
    await this.ensureInitialized();
    for (const pdf of pdfFiles) {
      try {
        // Check if already exists
        const existing = await this.get(
          `SELECT id FROM lecture_materials WHERE file_path = ?`,
          [pdf.path]
        );
        
        if (!existing) {
          await this.createMaterial({
            title: pdf.displayName,
            description: `Migrated from existing PDF: ${pdf.name}`,
            file_name: pdf.name,
            file_path: pdf.path,
            file_size: pdf.size,
            subject: 'Mathematics', // Default subject
            grade_level: 'Elementary', // Default grade level
            created_by: 'system'
          });
        }
      } catch (error) {
        console.error(`Error migrating PDF ${pdf.name}:`, error);
      }
    }
  }

  async close(): Promise<void> {
    return new Promise((resolve) => {
      if (this.db) {
        this.db.close((err) => {
          if (err) console.error('Database close error:', err);
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
}

// Singleton instance
let dbManager: DatabaseManager | null = null;

export function getDatabase(): DatabaseManager {
  if (!dbManager) {
    dbManager = new DatabaseManager();
  }
  return dbManager;
}

export default DatabaseManager;
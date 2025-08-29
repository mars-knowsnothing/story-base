#!/usr/bin/env python3

import sqlite3

def check_chapters_schema():
    conn = sqlite3.connect('story_base.db')
    cursor = conn.cursor()
    
    # Get table info
    cursor.execute("PRAGMA table_info(chapters)")
    columns = cursor.fetchall()
    
    print("Chapters table columns:")
    for col in columns:
        print(f"  {col[1]} ({col[2]}) - {'NOT NULL' if col[3] else 'NULL'} - {'PRIMARY KEY' if col[5] else ''}")
    
    conn.close()

if __name__ == "__main__":
    check_chapters_schema()
import sqlite3

def clear_users_table():
    try:
        # Connect to your database
        conn = sqlite3.connect('pokemons_db.db')
        cursor = conn.cursor()
        
        # Delete all records from users table
        cursor.execute("DELETE FROM users")
        
        # Commit the changes
        conn.commit()
        print("Successfully deleted all users from the database")
        
        # Optional: Reset the auto-increment counter
        cursor.execute("DELETE FROM sqlite_sequence WHERE name='users'")
        conn.commit()
        
    except sqlite3.Error as e:
        print(f"An error occurred: {e}")
    
    finally:
        # Close the connection
        conn.close()

if __name__ == "__main__":
    clear_users_table()
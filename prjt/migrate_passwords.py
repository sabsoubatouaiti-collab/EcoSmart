#!/usr/bin/env python3
"""
Migration script to hash existing plain-text passwords
Run this ONCE to upgrade existing users to secure passwords
"""

import json
import os
from werkzeug.security import generate_password_hash

USERS_FILE = 'data/users.json'

def migrate_passwords():
    """Migrate plain-text passwords to hashed passwords"""
    
    if not os.path.exists(USERS_FILE):
        print(f"✗ {USERS_FILE} not found!")
        return False
    
    # Load users
    with open(USERS_FILE, 'r') as f:
        users = json.load(f)
    
    migrated = 0
    for user in users:
        # Check if user has plain-text password
        if 'password' in user and 'password_hash' not in user:
            print(f"Hashing password for user: {user['email']}")
            try:
                # Hash the password
                user['password_hash'] = generate_password_hash(user['password'])
                # Remove plain-text password
                del user['password']
                migrated += 1
            except Exception as e:
                print(f"✗ Error hashing password for {user['email']}: {e}")
                return False
        elif 'password_hash' in user and 'password' in user:
            # Password already hashed, just remove plain-text
            print(f"Removing plain-text password for user: {user['email']}")
            del user['password']
            migrated += 1
    
    if migrated == 0:
        print("✓ All passwords are already hashed. No migration needed.")
        return True
    
    # Save migrated users
    with open(USERS_FILE, 'w') as f:
        json.dump(users, f, indent=2)
    
    print(f"✓ Successfully migrated {migrated} user(s)")
    print(f"✓ Saved to {USERS_FILE}")
    return True

if __name__ == '__main__':
    try:
        success = migrate_passwords()
        exit(0 if success else 1)
    except Exception as e:
        print(f"✗ Migration failed: {e}")
        exit(1)

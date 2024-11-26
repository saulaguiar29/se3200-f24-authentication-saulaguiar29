# Card Creator

## Resource
**Pokemon**

**Attributes:**
- **name** (string)
- **hp** (integer)
- **element** (string)
- **move** (string)
- **description** (string)

**User**
- **first_name** (string)
- **last_name** (string)
- **email** (string)
- **password** (string)

## Schema
```sql
CREATE TABLE pokemons (
    id INTEGER PRIMARY KEY,
    name TEXT,
    hp INTEGER,
    element TEXT,
    move TEXT,
    description TEXT
);

CREATE TABLE users(
    id INTEGER PRIMARY KEY,
    first_name TEXT,
    last_name TEXT,
    email TEXT,
    password TEXT
);
```
### REST Endpoints
| **Name**                          | **Method** | **Path**                  |
|-----------------------------------|------------|---------------------------|
| Retrieve Pokémon collection        | `GET`      | `/pokemons`               |
| Retrieve Pokémon member            | `GET`      | `/pokemons/<id>`          |
| Create Pokémon member              | `POST`     | `/pokemons`               |
| Update Pokémon member              | `PUT`      | `/pokemons/<id>`          |
| Delete Pokémon member              | `DELETE`   | `/pokemons/<id>`          |
| Save Color member                  | `PUT`      | `/sessions/settings`      |
| Create User member                 | `POST`     | `/users`                  |
| Login User member                  | `POST`     | `sessions/auth`           |
| Logout User member                 | `POST`     | `sessions/logout`         |
| Create session member              | `POST`     | `/sessions`               |




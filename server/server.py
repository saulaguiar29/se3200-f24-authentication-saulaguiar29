from flask import Flask, request, g
from pokemons import PokemonDB
from passlib.hash import bcrypt
from session_store import SessionStore
session_store = SessionStore()
app = Flask(__name__)

def load_session_data():
    auth_header = request.headers.get("Authorization")
    if auth_header and auth_header.startswith("Bearer "):
        session_id = auth_header.removeprefix("Bearer ")
    else:
        session_id = None

    if session_id:
        session_data = session_store.get_session_data(session_id)
        print("loaded session data", session_data)
    #if the session ID is either missing or session data is invalid
    if session_id == None or session_data == None:
        #create a new session and session ID
        session_id = session_store.create_session()
        #load the session with the new session ID
        session_data = session_store.get_session_data(session_id)
    g.session_id = session_id
    g.session_data = session_data
    
# @app.route("/pokemons/<int:pokemon_id>", methods=["OPTIONS"])
# def handle_cors_options(pokemon_id):
#     return "", 204, {
#         "Access-Control-Allow-Origin": "*", 
#         "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",  
#         "Access-Control-Allow-Headers": "Content-Type"  
#     }

@app.before_request
def before_request_func():
    if request.method == "OPTIONS":
        response = app.response_class("", status=204)
        response.headers["Access-Control-Allow-Origin"] = "*"
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
        return response
    load_session_data()

@app.after_request
def after_request_func(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
    return response

@app.route("/sessions", methods =["GET"])
def retrieve_session():
    return {
        'id': g.session_id,
        'data': g.session_data
    }



@app.route("/pokemons", methods=["GET"])
def retrieve_pokemons():
    
    db = PokemonDB("pokemons_db.db")
    pokemons = db.getPokemons()
    return pokemons, 200, {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type"
    }
@app.route("/pokemons/<int:pokemon_id>", methods=["GET"])
def retrieve_pokemon(pokemon_id):
    if "user_id" not in g.session_data:
        return "Unauthenticated", 401
    
    db = PokemonDB("pokemons_db.db")
    pokemon = db.getPokemon(pokemon_id)
    if pokemon:
        return pokemon, 200, {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type"
    }
    else:

        return f"Pokemon with {pokemon_id} not found", 404, {"Access-Control-Allow-Origin" : "*"}

@app.route("/pokemons", methods=["POST"])
def create_pokemon():
    print("The request data is: ", request.form)
    name = request.form["name"]
    hp = request.form["hp"]
    element = request.form["element"]
    move = request.form["move"]
    description = request.form["description"]
    db = PokemonDB("pokemons_db.db")
    db.createPokemon(name,hp,element,move,description)
    return "Created", 201, {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type"
    }

@app.route("/pokemons/<int:pokemon_id>",methods=["PUT"])
def update_pokemon(pokemon_id):
    print("update pokemon with ID", pokemon_id)
    db = PokemonDB("pokemons_db.db")
    pokemon = db.getPokemon(pokemon_id)
    if pokemon:
        name =request.form["name"]
        hp = request.form["hp"]
        element = request.form["element"]
        move = request.form["move"]
        description = request.form["description"]
        db.updatePokemon(pokemon_id,name,hp,element,move,description)
        return "Updated", 200, {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type"
    }
    else:
        return f"Pokemon with {pokemon_id} not found", 404, {"Access-Control-Allow-Origin" : "*"}
    
@app.route("/pokemons/<int:pokemon_id>", methods=["DELETE"])
def delete_pokemon(pokemon_id):
    print("delete pokemon with ID", pokemon_id)
    db = PokemonDB("pokemons_db.db")
    pokemon = db.getPokemon(pokemon_id)
    if pokemon:
        db.deletePokemon(pokemon_id)
        return "Deleted", 200, {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type"
    }
    else:
        return f"Pokemon with ID {pokemon_id} not found", 404, {"Access-Control-Allow-Origin": "*"}
    
@app.route("/users", methods=["POST"])
def create_user():
    print("The request data is: ", request.form)
    first_name = request.form["first_name"]
    last_name = request.form["last_name"]
    email = request.form["email"]
    password = request.form["password"]

    hashed_password = bcrypt.hash(password)

    db = PokemonDB("pokemons_db.db")
    # need to check if email has already been used to avoid duplicate accounts
    # need to encryot oasswird befire storing in DB
    if db.get_user_by_email(email):
        return f"User with email {email} already exists", 422, {"Access-Control-Allow-Origin": "*"}
    else:
        db.createUser(first_name,last_name,email, hashed_password)
        return "Created", 201, {"Access-Control-Allow-Origin": "*"}
    

@app.route("/sessions/auth", methods=["POST"])
def login():
    try:
        email = request.form['email']
        password = request.form['password']
        
        db = PokemonDB("pokemons_db.db")
        user = db.get_user_by_email(email)
        
        if user is None:
            return "Invalid email or password", 401, {"Access-Control-Allow-Origin": "*"}
            
        if bcrypt.verify(password, user['password']):
            g.session_data["user_id"] = user["id"]
            return "Authenticated", 201, {"Access-Control-Allow-Origin": "*"}
        else:
            return "Invalid email or password", 401, {"Access-Control-Allow-Origin": "*"}
            
    except Exception as e:
        print(f"Login error: {str(e)}")  # Log the actual error
        return "Internal server error", 500, {"Access-Control-Allow-Origin": "*"}

@app.route("/sessions/settings", methods=["PUT"])
def setFavoriteColor():
    print("the request color is:", request.form)
    color = request.form["color"]
    g.session_data["fav_color"] = color
    return "Color Saved", 200
@app.route("/sessions/logout", methods=["POST"])
def logout():
    # Remove the user_id from the session data
    if "user_id" in g.session_data:
        del g.session_data["user_id"]
    return "Logged out", 200, {"Access-Control-Allow-Origin": "*"}
def run():
    app.run(port=8080)

if __name__ == "__main__":
    run()  
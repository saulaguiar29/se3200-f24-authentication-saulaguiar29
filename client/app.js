console.log("connected");

//logout button
let logoutButton = document.querySelector("#logout-button");

logoutButton.addEventListener("click", logout);

//let loginButton = document.querySelector("#login-btn");

let createAccountButton = document.querySelector("#create-account-btn");
let loginUserButton = document.querySelector("#login-btn");

let showRegisterButton = document.querySelector("#show-register-btn");
let showLoginButton = document.querySelector("#show-login-btn");

let cardCreatorPage = document.querySelector("#card-creator-page");
let signinPage = document.querySelector("#signin-page");
let registerPage = document.querySelector("#register-page");
//
let inputFavColor = document.querySelector("#colorPicker");
let saveColorButton = document.querySelector("#save-color-button");

//
showRegisterButton.addEventListener("click", () => {
  signinPage.style.display = "none";
  registerPage.style.display = "flex";
});

showLoginButton.addEventListener("click", () => {
  registerPage.style.display = "none";
  signinPage.style.display = "flex";
});

// loginButton.addEventListener("click", loginUser);
// createAccountButton.addEventListener("click", createAccount);

function showCardCreatorPage() {
  signinPage.style.display = "none";
  registerPage.style.display = "none";
  cardCreatorPage.style.display = "flex";
  loadCardsFromServer();
}

//

saveColorButton.addEventListener("click", function () {
  console.log("favColor: ", inputFavColor.value);
  document.body.style.backgroundColor = inputFavColor.value;
  let data = "color=" + encodeURIComponent(inputFavColor.value);

  fetch("http://localhost:8080/sessions/settings", {
    headers: {
      Authorization: authorizationHeader(),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    method: "PUT",
    body: data,
  }).then(function (response) {
    console.log(response.text);
    document.body.style.backgroundColor = inputFavColor.value;
  });
});

let cardCollection = document.getElementById("card-collection");

function addCard(cardData) {
  let newCard = document.createElement("div");
  newCard.classList.add("card");

  //card
  let cardName = document.createElement("h3");
  let cardHp = document.createElement("h4");
  let cardElement = document.createElement("h4");
  let cardMove = document.createElement("h5");
  let cardDescription = document.createElement("p");

  cardName.textContent = `Name: ${cardData.name}`;
  cardHp.textContent = `Hp: ${cardData.hp}`;
  cardElement.textContent = `Type: ${cardData.element}`;
  cardMove.textContent = `Move: ${cardData.move}`;
  cardDescription.textContent = `Description: ${cardData.description}`;

  newCard.appendChild(cardName);
  newCard.appendChild(cardHp);
  newCard.appendChild(cardElement);
  newCard.appendChild(cardMove);
  newCard.appendChild(cardDescription);

  //update
  let updateButton = document.createElement("button");
  updateButton.textContent = "Update";
  updateButton.id = "update-button";
  updateButton.onclick = () => populateUpdateForm(cardData); //updateCard(cardData.id);

  newCard.appendChild(updateButton);

  //delete
  let deleteButton = document.createElement("button");
  deleteButton.textContent = "Delete";
  deleteButton.id = "delete-button";
  deleteButton.onclick = () => confirmDelete(cardData.id); //deleteCard(cardData.id);

  newCard.appendChild(deleteButton);

  cardCollection.prepend(newCard);
}
//populates
function populateUpdateForm(cardData) {
  // Fill the fields so you can edit
  document.querySelector("#input-name").value = cardData.name;
  document.querySelector("#input-hp").value = cardData.hp;
  document.querySelector("#input-element").value = cardData.element;
  document.querySelector("#input-move").value = cardData.move;
  document.querySelector("#input-description").value = cardData.description;

  //Change the button text to update card
  addCardButton.textContent = "Update Card";
  addCardButton.onclick = () => updateCard(cardData.id);
}
//deleteConfirmation

function confirmDelete(pokemon_id) {
  if (confirm("Are you sure you wish to delete this card?")) {
    deleteCard(pokemon_id);
  }
}
//Update the readme on this project befor its due
function loadCardsFromServer() {
  fetch("http://localhost:8080/pokemons", {
    methods: "GET",
    headers: {
      Authorization: authorizationHeader(),
    },
  }).then(function (response) {
    if (response.status == 401) {
      return;
    }
    response.json().then(function (data) {
      console.log(data);
      let pokemons = data;
      cardCollection.textContent = "";
      pokemons.forEach(addCard);
    });
  });
}

let addCardButton = document.querySelector("#add-button");
function addNewCard() {
  console.log("button clicked");
  let inputCardName = document.querySelector("#input-name");
  let inputCardHp = document.querySelector("#input-hp");
  let inputCardElement = document.querySelector("#input-element");
  let inputCardMove = document.querySelector("#input-move");
  let inputCardDescription = document.querySelector("#input-description");

  console.log(
    inputCardName.value,
    inputCardHp,
    inputCardElement,
    inputCardMove,
    inputCardDescription
  );
  //prep data to send to server
  let data = "name=" + encodeURIComponent(inputCardName.value);
  data += "&hp=" + encodeURIComponent(inputCardHp.value);
  data += "&element=" + encodeURIComponent(inputCardElement.value);
  data += "&move=" + encodeURIComponent(inputCardMove.value);
  data += "&description=" + encodeURIComponent(inputCardDescription.value);
  // name=Tatsu&review=Best%20Flying%20Coaster
  //send new review value to the serer
  fetch("http://localhost:8080/pokemons", {
    method: "POST",
    body: data,
    headers: {
      Authorization: authorizationHeader(),
      "Content-Type": "application/x-www-form-urlencoded",

      //
      Authorization: authorizationHeader(),
    },
  }).then(function (response) {
    console.log("new card created!", response);
    cardCollection.textContent = "";
    loadCardsFromServer();
  });
}

function updateCard(pokemon_id) {
  let name = document.querySelector("#input-name").value;
  let hp = document.querySelector("#input-hp").value;
  let element = document.querySelector("#input-element").value;
  let move = document.querySelector("#input-move").value;
  let description = document.querySelector("#input-description").value;

  let data = `name=${encodeURIComponent(name)}&hp=${encodeURIComponent(
    hp
  )}&element=${encodeURIComponent(element)}&move=${encodeURIComponent(
    move
  )}&description=${encodeURIComponent(description)}`;

  fetch(`http://localhost:8080/pokemons/${pokemon_id}`, {
    method: "PUT",
    body: data,
    headers: {
      Authorization: authorizationHeader(),
      "Content-Type": "application/x-www-form-urlencoded",
    },
  }).then((response) => {
    console.log(`Card ${pokemon_id} updated`, response);
    loadCardsFromServer();
  });
}

// Delete a Pokémon card
function deleteCard(pokemon_id) {
  fetch(`http://localhost:8080/pokemons/${pokemon_id}`, {
    method: "DELETE",

    headers: {
      Authorization: authorizationHeader(),
    },
  }).then((response) => {
    console.log(`Card ${pokemon_id} deleted!`, response);
    loadCardsFromServer();
  });
}
function resetForm() {
  document.querySelector("#input-name").value = "";
  document.querySelector("#input-hp").value = "";
  document.querySelector("#input-element").value = "";
  document.querySelector("#input-move").value = "";
  document.querySelector("#input-description").value = "";
  addCardButton.textContent = "Add a Card";
  addCardButton.onclick = addNewCard; // Reset button function
}

//Unfinished sign up
createAccountButton.onclick = function () {
  var inputFirstName = document.getElementById("first_name");
  var inputLastName = document.getElementById("last_name");
  var inputEmail = document.getElementById("email");
  var inputPassword = document.getElementById("password");
  var data = "first_name=" + encodeURIComponent(inputFirstName.value);
  data += "&last_name=" + encodeURIComponent(inputLastName.value);
  data += "&email=" + encodeURIComponent(inputEmail.value);
  data += "&password=" + encodeURIComponent(inputPassword.value);
  console.log("data to be sent to server", data);

  fetch("http://localhost:8080/users", {
    method: "POST",
    body: data,
    headers: {
      Authorization: authorizationHeader(),
      "Content-Type": "application/x-www-form-urlencoded",
    },
  }).then(function (response) {
    response.text().then(function (text) {
      //need to notify user if success or failure
      if (response.status == 201) {
        alert(text);

        signinPage.style.display = "block"; // brings user to sign in page
        registerPage.style.display = "none";
      } else {
        alert(text);
      }
    });
  });
};

//Login user
// loginUserButton.onclick = function () {
//   var inputemail = document.getElementById("signEmail");
//   var inputpassword = document.getElementById("signPassword");
//   var data = "email=" + encodeURIComponent(inputemail.value);
//   data += "&password=" + encodeURIComponent(inputpassword.value);
//   console.log("data to be sent to server", data);

//   fetch("http://localhost:8080/sessions/auth", {
//     method: "POST",
//     body: data,
//     headers: {
//       Authorization: authorizationHeader(),
//       "Content-Type": "application/x-www-form-urlencoded",
//     },
//   }).then(function (response) {
//     console.log("", response);

//     if (response.status == 201) {
//       // added stuff
//       createSessionId();
//       signinPage.style.display = "none";
//       cardCreatorPage.style.display = "block";
//     } else {
//     }
//   });
// };
loginUserButton.onclick = function () {
  var inputemail = document.getElementById("signEmail");
  var inputpassword = document.getElementById("signPassword");
  var data = "email=" + encodeURIComponent(inputemail.value);
  data += "&password=" + encodeURIComponent(inputpassword.value);

  fetch("http://localhost:8080/sessions/auth", {
    method: "POST",
    body: data,
    headers: {
      Authorization: authorizationHeader(),
      "Content-Type": "application/x-www-form-urlencoded",
    },
  })
    .then(function (response) {
      if (response.status === 500) {
        alert("Server error occurred. Please try again later.");
        return;
      }
      if (response.status === 401) {
        alert("Invalid email or password");
        return;
      }
      if (response.status === 201) {
        createSessionId();
        signinPage.style.display = "none";
        cardCreatorPage.style.display = "block";
      }
    })
    .catch(function (error) {
      console.error("Login error:", error);
      alert("An error occurred during login. Please try again.");
    });
};
function authorizationHeader() {
  let sessionID = localStorage.getItem("sessionID");
  if (sessionID) {
    return `Bearer ${sessionID}`;
  } else {
    return null;
  }
}

function createSessionId() {
  fetch("http://localhost:8080/sessions", {
    headers: {
      Authorization: authorizationHeader(),
    },
  }).then(function (response) {
    if (response.status == 200) {
      response.json().then(function (session) {
        localStorage.setItem("sessionID", session.id);
        console.log("Session Id from server", session.id);
        console.log("Session data from server", session.data);

        if (session.data.fav_color) {
          //dont forget to change index.html and where ever else put in inputFavColor
          inputFavColor.value = session.data.fav_color;
          document.body.style.bakgroundColor = session.data.fav_color;
        }
        loadCardsFromServer();
      });
    }
  });
}

function logout() {
  fetch("http://localhost:8080/sessions/logout", {
    method: "POST",
    headers: {
      Authorization: authorizationHeader(),
    },
  })
    .then(function (response) {
      if (response.status === 200) {
        // Remove the session ID from local storage
        localStorage.removeItem("sessionID");

        // Hide the card creator page
        cardCreatorPage.style.display = "none";

        // Show the sign-in page
        signinPage.style.display = "flex";

        // Reset the card collection
        cardCollection.textContent = "";

        // Optional: Reset the background color
        document.body.style.backgroundColor = ""; // or your default color
      } else {
        console.error("Logout failed");
        alert("Logout failed. Please try again.");
      }
    })
    .catch(function (error) {
      console.error("Logout error:", error);
      alert("An error occurred during logout. Please try again.");
    });
}
addCardButton.onclick = addNewCard;
//loadCardsFromServer(); moved into createSessionId()

createSessionId();

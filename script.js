
// API URL
var API = "https://www.themealdb.com/api/json/v1/1/";

// HTML Elements
var searchInput = document.getElementById("searchInput");
var searchBtn = document.getElementById("searchBtn");
var randomBtn = document.getElementById("randomBtn");

var foodContainer = document.getElementById("foodContainer");
var savedContainer = document.getElementById("savedContainer");
var message = document.getElementById("message");

var recipeModal = document.getElementById("recipeModal");
var recipeDetails = document.getElementById("recipeDetails");
var closeBtn = document.getElementById("closeBtn");

// Saved Data
var savedRecipes = JSON.parse(localStorage.getItem("savedRecipes")) || [];

var currentMeals = [];


// Search Food
async function searchFood() {

    var foodName = searchInput.value.trim();

    if (foodName === "") {
        message.innerText = "Please enter food name!";
        return;
    }

    message.innerText = "Loading...";

    try {

        var response = await fetch(
            API + "search.php?s=" + encodeURIComponent(foodName)
        );

        var data = await response.json();

        currentMeals = data.meals || [];

        showFood(currentMeals);

        if (currentMeals.length === 0) {
            message.innerText = "Food not found!";
        } else {
            message.innerText = currentMeals.length + " recipes found!";
        }

    }

    catch (error) {

        message.innerText = "Internet connection problem!";
        console.log(error);

    }

}


// Display Food
function showFood(meals) {

    foodContainer.innerHTML = "";

    meals.forEach(function(food) {

        var card = document.createElement("div");

        card.className = "food-card";

        card.innerHTML = `

            <img src="${food.strMealThumb}" alt="Food">

            <div class="food-info">

                <h3>${food.strMeal}</h3>

                <p>${food.strArea || "International"} Food</p>

                <button class="detail-btn" data-id="${food.idMeal}">
                    View Recipe
                </button>

                <button class="save-btn" data-id="${food.idMeal}">
                    ${isSaved(food.idMeal) ? "Remove Saved" : "Save Recipe"}
                </button>

            </div>
        `;

        foodContainer.appendChild(card);

    });

}


// Check Saved Food
function isSaved(id) {

    return savedRecipes.some(function(food) {
        return food.idMeal === id;
    });

}


// Save and Remove Recipe
function saveRecipe(id) {

    if (isSaved(id)) {

        savedRecipes = savedRecipes.filter(function(food) {
            return food.idMeal !== id;
        });

    } else {

        var food = currentMeals.find(function(item) {
            return item.idMeal === id;
        });

        if (food) {
            savedRecipes.push(food);
        }

    }

    localStorage.setItem("savedRecipes", JSON.stringify(savedRecipes));

    showSaved();
    showFood(currentMeals);

}


// Display Saved Recipes
function showSaved() {

    savedContainer.innerHTML = "";

    if (savedRecipes.length === 0) {

        savedContainer.innerHTML = "<p>No saved recipes yet.</p>";
        return;

    }

    savedRecipes.forEach(function(food) {

        var card = document.createElement("div");

        card.className = "food-card";

        card.innerHTML = `

            <img src="${food.strMealThumb}" alt="Food">

            <div class="food-info">

                <h3>${food.strMeal}</h3>

                <button class="detail-btn" data-id="${food.idMeal}">
                    View Recipe
                </button>

                <button class="save-btn" data-id="${food.idMeal}">
                    Remove
                </button>

            </div>
        `;

        savedContainer.appendChild(card);

    });

}


// Recipe Details
async function showDetails(id) {

    recipeModal.style.display = "block";

    recipeDetails.innerHTML = "Loading recipe...";

    try {

        var response = await fetch(API + "lookup.php?i=" + id);

        var data = await response.json();

        var food = data.meals[0];

        var ingredients = "";

        for (var i = 1; i <= 20; i++) {

            var item = food["strIngredient" + i];
            var quantity = food["strMeasure" + i];

            if (item && item.trim() !== "") {

                ingredients += "<li>" + item + " - " + quantity + "</li>";

            }

        }

        recipeDetails.innerHTML = `

            <h2>${food.strMeal}</h2>

            <img src="${food.strMealThumb}" alt="Food">

            <p>Category: ${food.strCategory}</p>

            <p>Area: ${food.strArea}</p>

            <h3>Ingredients</h3>

            <ul>${ingredients}</ul>

            <h3>Cooking Instructions</h3>

            <p>${food.strInstructions}</p>

        `;

    }

    catch (error) {

        recipeDetails.innerText = "Unable to load recipe.";

    }

}


// Search Button
searchBtn.addEventListener("click", searchFood);


// Enter Key
searchInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        searchFood();
    }

});


// Random Food
randomBtn.addEventListener("click", async function() {

    message.innerText = "Loading random food...";

    try {

        var response = await fetch(API + "random.php");

        var data = await response.json();

        currentMeals = data.meals || [];

        showFood(currentMeals);

        message.innerText = "Random recipe loaded!";

    }

    catch (error) {

        message.innerText = "Unable to load random food.";

    }

});


// Food Buttons
foodContainer.addEventListener("click", function(event) {

    var id = event.target.dataset.id;

    if (!id) return;

    if (event.target.classList.contains("detail-btn")) {
        showDetails(id);
    }

    if (event.target.classList.contains("save-btn")) {
        saveRecipe(id);
    }

});


// Saved Food Buttons
savedContainer.addEventListener("click", function(event) {

    var id = event.target.dataset.id;

    if (!id) return;

    if (event.target.classList.contains("detail-btn")) {
        showDetails(id);
    }

    if (event.target.classList.contains("save-btn")) {
        saveRecipe(id);
    }

});


// Close Popup
closeBtn.addEventListener("click", function() {

    recipeModal.style.display = "none";

});


// Close Popup Outside
recipeModal.addEventListener("click", function(event) {

    if (event.target === recipeModal) {
        recipeModal.style.display = "none";
    }

});


// Load Saved Recipes
showSaved();


// Default Food
searchInput.value = "chicken";
searchFood();

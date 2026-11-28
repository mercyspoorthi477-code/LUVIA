// const mongoose = require("mongoose");

const mongoose = require("mongoose");
require("dotenv").config();

const Review = require("../models/Review");
// const Review = require("../models/Review");


const USER_ID = "6b0b26c679e65ae65a88e41f";


const reviews=[

{
userId:USER_ID,
productName:"Whisper Ultra Clean XL+",
brand:"Whisper",
category:"Sanitary Pads",
price:399,
rating:4.8,
review:"Excellent absorption and comfortable for overnight protection.",
isSafe:true,
productLink:"https://www.amazon.in/s?k=Whisper+Ultra+Clean+XL%2B",
pros:[
"High absorption",
"Good leak protection",
"Easy availability"
],
cons:[
"Slightly thick"
]
},


{
userId:USER_ID,
productName:"Whisper Choice Wings XL",
brand:"Whisper",
category:"Sanitary Pads",
price:249,
rating:4.4,
review:"Affordable pad with good protection for normal flow.",
isSafe:true,
productLink:"https://www.amazon.in/s?k=Whisper+Choice+Wings+XL",
pros:[
"Affordable",
"Available everywhere"
],
cons:[
"Not suitable for heavy flow"
]
},


{
userId:USER_ID,
productName:"Stayfree Secure XL",
brand:"Stayfree",
category:"Sanitary Pads",
price:280,
rating:4.5,
review:"Soft material and comfortable for everyday use.",
isSafe:true,
productLink:"https://www.amazon.in/s?k=Stayfree+Secure+XL",
pros:[
"Soft surface",
"Budget friendly"
],
cons:[
"Average absorption"
]
},


{
userId:USER_ID,
productName:"Stayfree Advanced Dry Max",
brand:"Stayfree",
category:"Sanitary Pads",
price:350,
rating:4.6,
review:"Good dryness and suitable for overnight usage.",
isSafe:true,
productLink:"https://www.amazon.in/s?k=Stayfree+Advanced+Dry+Max",
pros:[
"Dry feeling",
"Good protection"
],
cons:[
"Plastic feel"
]
},


{
userId:USER_ID,
productName:"Sofy Bodyfit XL",
brand:"Sofy",
category:"Sanitary Pads",
price:350,
rating:4.6,
review:"Soft pads with comfortable fitting.",
isSafe:true,
productLink:"https://www.amazon.in/s?k=Sofy+Bodyfit+XL",
pros:[
"Soft",
"Comfortable fit"
],
cons:[
"Expensive"
]
},


{
userId:USER_ID,
productName:"Nua Ultra Thin Pads",
brand:"Nua",
category:"Organic Pads",
price:399,
rating:4.7,
review:"Ultra thin pads that feel lightweight and comfortable.",
isSafe:true,
productLink:"https://www.amazon.in/s?k=Nua+Ultra+Thin+Pads",
pros:[
"Ultra thin",
"Chemical free",
"Soft"
],
cons:[
"Premium price"
]
},


{
userId:USER_ID,
productName:"Sirona Natural Pads",
brand:"Sirona",
category:"Organic Pads",
price:299,
rating:4.4,
review:"Natural pads suitable for sensitive skin.",
isSafe:true,
productLink:"https://www.amazon.in/s?k=Sirona+Natural+Pads",
pros:[
"Skin friendly",
"Natural material"
],
cons:[
"Availability"
]
},


{
userId:USER_ID,
productName:"Carmesi Organic Cotton Pads",
brand:"Carmesi",
category:"Organic Pads",
price:349,
rating:4.6,
review:"Organic cotton pads with breathable comfort.",
isSafe:true,
productLink:"https://www.amazon.in/s?k=Carmesi+Organic+Cotton+Pads",
pros:[
"Organic cotton",
"Breathable"
],
cons:[
"Costly"
]
},


{
userId:USER_ID,
productName:"Pee Safe Organic Pads",
brand:"Pee Safe",
category:"Organic Pads",
price:299,
rating:4.4,
review:"Plant based pads designed for sensitive skin.",
isSafe:true,
productLink:"https://www.amazon.in/s?k=Pee+Safe+Organic+Pads",
pros:[
"Natural",
"Skin friendly"
],
cons:[
"Limited availability"
]
},


{
userId:USER_ID,
productName:"Rael Organic Cotton Pads",
brand:"Rael",
category:"Organic Pads",
price:599,
rating:4.7,
review:"Premium organic cotton pads with excellent comfort.",
isSafe:true,
productLink:"https://www.amazon.in/s?k=Rael+Organic+Cotton+Pads",
pros:[
"Premium quality",
"Very soft"
],
cons:[
"Very expensive"
]
},


{
userId:USER_ID,
productName:"Sirona Menstrual Cup",
brand:"Sirona",
category:"Menstrual Cups",
price:399,
rating:4.5,
review:"Reusable menstrual cup providing long-lasting protection.",
isSafe:true,
productLink:"https://www.amazon.in/s?k=Sirona+Menstrual+Cup",
pros:[
"Reusable",
"Eco friendly",
"Long usage"
],
cons:[
"Needs practice initially"
]
},


{
userId:USER_ID,
productName:"Carmesi Menstrual Cup",
brand:"Carmesi",
category:"Menstrual Cups",
price:499,
rating:4.6,
review:"Comfortable reusable menstrual cup.",
isSafe:true,
productLink:"https://www.amazon.in/s?k=Carmesi+Menstrual+Cup",
pros:[
"Reusable",
"Affordable"
],
cons:[
"Learning curve"
]
}

];



async function seedReviews(){

try{

await mongoose.connect(process.env.MONGO_URI);

console.log("MongoDB Connected");


for (const item of reviews) {
    await Review.findOneAndUpdate(
        { productName: item.productName },
        item,
        { upsert: true, new: true, runValidators: true }
    );
}

console.log("Sample reviews added or updated successfully");


process.exit();

}
catch(error){

console.log(error);
process.exit();

}

}


seedReviews();
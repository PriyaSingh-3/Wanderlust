const express = require ("express");
const app = express();
const mongoose = require('mongoose');
const Listing= require("./models/listing .js");
const path= require("path");
const methodOverride= require("method-override");
const ejsMate=require("ejs-mate");
const wrapAsync =require("./utils/wrapAsync.js");
const ExpressError =require("./utils/expressError.js");

main().then((_res)=>{
    console.log("connected to DB");
})
.catch((err )=>{console.log(err);

});

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/wanderlust');
}
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.engine("ejs",ejsMate);
app.use(express.static(path.join(__dirname,"/public")));

let port=8080;


app.get("/",async(_req,res)=>{
    res.send("hi! Root is working");
});
//Index route
app.get("/listings", async(_req,res)=>{
    const allListings= await Listing.find({});
    res.render("listing/index.ejs", {allListings});
    
});
//  new route
app.get("/listings/new", (_req,res)=>{
    res.render("listing/new.ejs");
});
//create Route
app.post("/listings",wrapAsync(async(req,res, _next)=>{
    
     const  newListing= new Listing(req.body.listing);   
    await newListing.save();
    res.redirect("/listings");
})

);
// Edit Route
app.get("/listings/:id/edit",async(req,res)=>{
    let{id}= req.params;
   const listing= await Listing.findById(id);
   res.render("listing/edit.ejs",{listing});
});
//Update Route
app.put("/listings/:id",async(req,res)=>{
     let{id}= req.params;
     await Listing.findByIdAndUpdate(id,{...req.body.listing});
     res.redirect(`/listings/${id}`);

});
// Delete Route
app.delete("/listings/:id",async(req,res)=>{
     let{id}= req.params;
     let deleteListing=await Listing.findByIdAndDelete(id);
     console.log(deleteListing);
     res.redirect("/listings");


});



// READ: Show Route
app.get("/listings/:id", async(req,res)=>{
    let{id}= req.params;
    const listing= await Listing.findById(id);
    res.render("listing/show.ejs",{listing});

});

// app.get("/testListing", async (req,res)=>{
//     let sampleListing= new Listing({
//         titleitle:"My New York villa",
//         description:"By The Beach",
//         price:2600,
//         location:"Calangute,Goa",
//         country:"India",
//     });
//     await sampleListing.save();
//     console.log("Sample was save");
//     res.send("sucessfull Testing");
// });

app.use((err,   _req, res, _next)=>{
    let{statusCode, message}= err;
    res.status(statusCode).send(message);
});

app.listen(port,()=>{
    console.log("server is listening on port 8080");

});

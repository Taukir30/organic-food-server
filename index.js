const express = require('express')
const cors = require('cors');
const app = express()
require('dotenv').config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

const port = process.env.PORT || 3000;

//middleware
app.use(express.json());
app.use(cors());


//mongodb connection uri
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@ta.qolps9k.mongodb.net/?appName=TA`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});


async function run() {
    try {
        // Connect the client to the server	(optional starting in v4.7)
        await client.connect();

        //getting the database
        const db = client.db('organic_food_db');

        //getting the table/collection
        const userCollection = db.collection('users');
        const productsCollection = db.collection('products');


         //products APIs----------------------------------------------------------
        //create
        app.post('/addproducts', async (req, res) => {
            const newproducts = req.body;
            const result = await productsCollection.insertOne(newproducts);
            res.send(result);
        })

        //all productss
        app.get('/allproducts', async (req, res) => {

            const cursor = productsCollection.find().sort({ created_at: -1 });
            const result = await cursor.toArray();
            res.send(result);
        })

        //products details read api
        app.get('/products/:id', async (req, res) => {
            const id = req.params.id;

            if (!/^[a-fA-F0-9]{24}$/.test(id)) {
                res.send({})
            }

            const query = { _id: new ObjectId(id) };
            // const query = { _id: id };
            const result = await productsCollection.findOne(query);
            res.send(result);
        })


        // Send a ping to confirm a successful connection
        await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);


app.get('/', (req, res) => {
    res.send('Organic server is running!')
})

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})

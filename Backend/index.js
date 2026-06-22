const express = require('express');
const app = express();
const port = 5000;

const cors = require('cors');
require('dotenv').config();

app.use(cors());
app.use(express.json());

const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const uri = process.env.MONGO_URI;



app.get('/', (req, res) => {
    res.send('Hello World!');
});


const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        await client.connect();

        const database = client.db("art_hub_db");
        const paintingCardCollection = database.collection('paintingCard');



        //Artist get

        app.get('/api/artworks', async (req, res) => {
            const cursor = paintingCardCollection.find();
            const result = await cursor.toArray();

            res.send(result);
        })

        //Artist post
        app.post('/api/artistcard', async (req, res) => {
            const data = req.body;

            const cardInfo = {
                ...data,
                createdAt: new Date()
            }

            const result = await paintingCardCollection.insertOne(cardInfo).toArray();
            res.send(result);
        })

        //Artistwork by userid

        app.get('/api/getArtworksById/:artistId', async (req, res) => {
            const artistId = req.params.artistId;

            const filter = {
                userId: artistId
           };

            const result = await paintingCardCollection.find(filter).toArray();

            res.send(result);
        });


        //Artist patch
        app.patch('/api/artistcard/:id', async (req, res) => {

            const id = req.params.id;
            const body = req.body;

            const filter = {
                _id: new ObjectId(id)
            }

            const updatedDoc = {
                $set: {
                    title: body.title,
                    category: body.category,
                    price: body.price,
                    description: body.description
                }
            }

            const result = await paintingCardCollection.updateOne(filter, updatedDoc);
            res.send(result);
        })


        //Artwork delete

        app.delete('/api/artwork/:artworkId', async (req, res) => {
            try {
                const id = req.params.artworkId;

                const filter = {
                    _id: new ObjectId(id)
                };

                const result = await paintingCardCollection.deleteOne(filter);

                if (result.deletedCount === 0) {
                    return res.status(404).send({ message: "Artwork not found" });
                }

                res.send({
                    success: true,
                    message: "Artwork deleted successfully",
                    deletedCount: result.deletedCount
                });

            } catch (error) {
                res.status(500).send({
                    success: false,
                    message: error.message
                });
            }
        });

        await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {

    }
}
run().catch(console.dir);

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
});
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
const express = require('express');
const dotenv = require('dotenv');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
dotenv.config();


const app = express();
const cors = require('cors');
const port = process.env.PORT || 5000;
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('Hello World!')
})




const uri = process.env.MONGO_URI;

const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});
async function run() {
    try {
        const db = client.db('assignmet-9');
        const allDataCollection = db.collection('allcarddata');
        const allComments = db.collection('allComments')

        // get all idea 
        app.get('/allidea', async (req, res) => {
            const cursore = allDataCollection.find();
            const result = await cursore.toArray();
            res.send(result);
        })
        // post idea 
        app.post('/allidea', async (req, res) => {
            const newData = req.body;
            const result = await allDataCollection.insertOne(newData);
            res.send(result)
        })
        // get single idea 
        app.get('/allidea/:id', async (req, res) => {
            const id = req.params.id;
            const query = {
                _id: new ObjectId(id)
            };
            const result = await allDataCollection.findOne(query);
            res.send(result);

        })
        // get my idea 
        app.get('/myidea', async (req, res) => {
            const email = req.query.email;
            if (!email) {
                return res.status(400).send({ message: "Email is required" });
            }
            const query = { userEmail: email };
            const result = await allDataCollection.find(query).toArray();
            res.send(result);
        })
        // edit my idea 
        app.patch('/myidea/:id', async (req, res) => {
            const id = req.params.id;
            const filter = {
                _id: new ObjectId(id),
            }
            const updatedData = req.body;
            const updateDocument = {
                $set: {
                    ideaTitle: updatedData.ideaTitle,
                    shortDescription: updatedData.shortDescription,
                    category: updatedData.category,
                    detailedDescription: updatedData.detailedDescription,
                    problemStatement: updatedData.problemStatement,
                    proposedSolution: updatedData.proposedSolution,
                    estimatedBudget: updatedData.estimatedBudget,
                    targetAudience: updatedData.targetAudience,
                    tags: updatedData.tags,
                    imageURL: updatedData.imageURL,

                }
            }
            const result = await allDataCollection.updateOne(filter , updateDocument);
            res.send(result);


        })

        // post comment 
        app.post('/postcomment', async (req, res) => {
            const comment = req.body;
            const result = await allComments.insertOne(comment);
            res.send(result);
        })

        await client.connect();

        await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {

        // await client.close();
    }
}
run().catch(console.dir);






app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})

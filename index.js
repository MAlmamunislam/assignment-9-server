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
         // await client.connect();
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
            const result = await allDataCollection.updateOne(filter, updateDocument);
            res.send(result);


        })

        // delete my idea 
        app.delete('/myidea/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };

            try {
                const result = await allDataCollection.deleteOne(query);
                res.send(result);
            } catch (error) {
                console.error("Error deleting idea:", error);
                res.status(500).send({ message: "Failed to delete idea" });
            }
        });

        // post comment 
        app.post('/postcomment', async (req, res) => {
            const comment = req.body;
            const result = await allComments.insertOne(comment);
            res.send(result);
        })

        // get comment for card 
        app.get('/comments/:ideaId', async (req, res) => {
            const id = req.params.ideaId;


            const query = { ideaId: id };


            const result = await allComments.find(query).toArray();
            res.send(result);
        });
        // comment delete 

        app.delete('/comments/:id', async (req, res) => {
            const id = req.params.id;

            try {
                const query = { _id: new ObjectId(id) };
                const result = await allComments.deleteOne(query);
                res.send(result);
            } catch (error) {
                console.error("Error deleting comment:", error);
                res.status(500).send({ message: "Failed to delete comment" });
            }
        });

        // edit comment 
        app.patch('/comments/:id', async (req, res) => {
            const id = req.params.id;
            const filter = { _id: new ObjectId(id) };
            const updatedComment = req.body;

            const updateDocument = {
                $set: {
                    text: updatedComment.text
                }
            };

            try {
                const result = await allComments.updateOne(filter, updateDocument);
                res.send(result);
            } catch (error) {
                console.error("Error updating comment:", error);
                res.status(500).send({ message: "Failed to update comment" });
            }
        });

        // get my all comment 
       
        app.get('/my-comments', async (req, res) => {
            const email = req.query.email; 

            if (!email) {
                return res.status(400).json({ message: "Email is required" });
            }

            try {
                
                const myComments = await db.collection('allComments')
                    .find({ userEmail: email })
                    .sort({ createdAt: -1 })
                    .toArray();

                res.json(myComments);
            } catch (error) {
                res.status(500).json({ message: "Server error", error });
            }
        });



       

        // await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {

        // await client.close();
    }
}
run().catch(console.dir);






app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})

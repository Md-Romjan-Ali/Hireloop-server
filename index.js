const { setServers } = require("node:dns");
setServers(["8.8.8.8", "8.8.4.4"]);

const express = require('express')
const cors = require("cors")
const app = express()
require("dotenv").config()
const port = process.env.PORT || 5000
const { MongoClient, ServerApiVersion, Collection, ObjectId } = require('mongodb');

app.use(cors())
app.use(express.json())

const uri = process.env.MONGODB_URI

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
        await client.connect();
        const hireloop = client.db("hireloop");
        const jobsCollection = hireloop.collection("postjobs");
        const companyCollection = hireloop.collection("company")
        const applicationCollection = hireloop.collection("application")
        app.post("/api/post", async (req, res) => {
            const cursor = req.body
            const result = await jobsCollection.insertOne(cursor)
            res.send(result)
        })
        app.get('/api/post', async (req, res) => {
            const query = {}
            if (req.query.companyId) {
                query.companyId = req.query.companyId
            }
            if (req.query.status) {
                query.status = req.query.status;
            }
            const result = await jobsCollection.find(query).toArray()
            res.send(result)
        })
        app.get("/api/post", async (req, res) => {
            const cursor = req.body
            const count = parseInt(req.query.count)
            const result = await jobsCollection.find(cursor).limit(count).toArray()
            res.send(result)
        })
        app.get('/api/post/:jobsId', async (req, res) => {
            const id = req.params.jobsId
            const query = { _id: new ObjectId(id) }
            const result = await jobsCollection.findOne(query)
            res.send(result)
        })
        app.post('/api/company', async (req, res) => {
            const cursor = req.body
            const result = await companyCollection.insertOne(cursor)
            res.send(result)
        })
        app.get("/api/my/company", async (req, res) => {
            const query = {}
            if (req.query.recruiterId) {
                query.recruiterId = req.query.recruiterId
            }
            const ressult = await companyCollection.findOne(query)
            res.send(ressult)
        })
        // applicaitn 
        app.post('/api/application', async (req, res) => {
            const cursor = req.body
            const result = await applicationCollection.insertOne(cursor)
            res.send(result)
        })
        app.get('/api/application', async (req, res) => {
            const result = await applicationCollection.find().toArray()
            res.send(result)
        })


        // app.get("/api/company", async (req, res) => {
        //     const cursor = req.body
        //     const count = parseInt(req.query.count)
        //     const result = await companyCollection.find(cursor).limit(count).toArray()
        //     res.send(result)
        // })
        // app.get("/api/company/:jobsId", async (req, res) => {
        //     const id = req.params.jobsId
        //     const query = { _id: new ObjectId(id) }
        //     const result = await companyCollection.findOne(query)
        //     res.send(result)
        // })
        // Send a ping to confirm a successful connection
        await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // await client.close();
    }
}
run().catch(console.dir);


app.get('/', (req, res) => {
    res.send('Hello World!')
})

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})
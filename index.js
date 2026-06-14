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
app.get('/', (req, res) => {
    res.send('Hello World!')
})
// const logger = async (req, res, next) => {
//     console.log('thi is logged sever', req.params);

//     next()
// }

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
        const sessionCollection = hireloop.collection("session")
        const userCollection = hireloop.collection("user")
        const verifyToken = async (req, res, next) => {
            console.log('vefigytoken er log ', req.headers);
            const authHeader = req?.headers?.authorization
            if (!authHeader) {
                return res.status(401).send({ message: 'aunauthorzed' })
            }
            const token = authHeader.split(' ')[1]
            if (!token) {
                return res.status(401).send({ message: 'aunauthorzed' })
            }
            const query = { token: token }
            const session = await sessionCollection.findOne(query)
            const userId = session?.userId
            console.log(toString(userId), 'is this');
            const queryData = {
                _id: userId
            }
            const user = await userCollection.findOne(queryData)
            console.log(user, 'this is user');
            req.user = user;
            next()
        }
        const vefifyAdmin = (req, res, next) => {

            if (req?.user?.role !== 'admin') {
                return res.status(401).send({ message: 'forbidden access' })
            }
            console.log(req.user, 'user');
            next()
        }
        const vefifySeeker = (req, res, next) => {

            if (req?.user?.role !== 'seecker') {
                return res.status(401).send({ message: 'forbidden access' })
            }

            next()
        }

        app.post("/api/post", verifyToken, async (req, res) => {
            const cursor = req.body
            const result = await jobsCollection.insertOne(cursor)
            res.send(result)
        })

        // app.get('/api/post', async (req, res) => {
        //     const query = {}
        //     if (req.query.companyId) {
        //         query.companyId = req.query.companyId
        //     }
        //     if (req.query.status) {
        //         query.status = req.query.status;
        //     }
        //     const result = await jobsCollection.find(query).toArray()
        //     res.send(result)
        // })

        // app.get("/api/post", async (req, res) => {
        //     const cursor = req.body
        //     const count = parseInt(req.query.count)
        //     const result = await jobsCollection.find(cursor).limit(count).toArray()
        //     res.send(result)
        // })

        app.get("/api/post", async (req, res) => {
            console.log(req.query.companyName, 'from beckend');
            const query = {}
            if (req.query.companyName) {
                query.companyName = {
                    $regex: req.query.companyName,
                    $options: "i"
                }
            }
            const result = await companyCollection.find(query).toArray()
            for (const results of result) {
                const filter = { recruiterId: results._id.toString() }
                const jobCount = await applicationCollection.countDocuments(filter)
                results.application = jobCount
            }
            res.send(result)
        })

        app.get('/api/post/:jobsId', async (req, res) => {
            const id = req.params.jobsId
            console.log(id);
            const query = { _id: new ObjectId(id) }
            const result = await companyCollection.findOne(query)
            console.log(result);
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
        app.get("/api/company", async (req, res) => {

            const ressult = await companyCollection.find().toArray()
            res.send(ressult)
        })
        app.patch("/api/company/:id", verifyToken, vefifyAdmin, async (req, res) => {
            const id = req.params.id
            console.log(req.user, 'from bekenkc');
            const update = req.body;
            const query = { _id: new ObjectId(id) }
            const result = await companyCollection.updateOne(
                query,
                { $set: update }
            )
            res.send(result)
        })
        // applicaitn 
        app.post('/api/application', async (req, res) => {
            const cursor = req.body
            const result = await applicationCollection.insertOne(cursor)
            res.send(result)
        })
        app.get('/api/application', async (req, res) => {
            const result = await applicationCollection.find().toArray()
            console.log(req.headers, 'user');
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
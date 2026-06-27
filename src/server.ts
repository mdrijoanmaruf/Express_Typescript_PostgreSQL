import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import { Pool, Result } from "pg";
const app: Application = express();
const port = 3000;

app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true })); // Extend will take nested data also

const pool = new Pool({
  connectionString:
    "postgresql://neondb_owner:npg_eVAao1FGr4YN@ep-royal-hall-atk3wa8c-pooler.c-9.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require",
});

// Db Init
const initDB = async () => {
  try {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS users(
            id SERIAL PRIMARY KEY,
            name VARCHAR(20),
            email VARCHAR(20) UNIQUE NOT NULL,
            password VARCHAR(20) NOT NULL,
            is_active BOOLEAN DEFAULT true,
            age INT,
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
        )
            `);
    console.log("Database connected successfully");
  } catch (error) {
    console.log(error);
  }
};

initDB();

app.get("/", (req: Request, res: Response) => {
  //   res.send('Express Server is running')
  res.status(200).json({
    message: "Express server running ....",
    author: "Md Rijoan Maruf",
  });
});

// Post a user Method
app.post("/api/users", async (req: Request, res: Response) => {
  try {
    // console.log(req.body)
    const { name, email, password, is_active, age, created_at, updated_at } =
      req.body;

    const result = await pool.query(
      `
        INSERT INTO users(name , email , password , is_active , age , created_at, updated_at) VALUES($1, $2, $3, $4, $5, $6, $7) RETURNING *
        `,
      [name, email, password, is_active, age, created_at, updated_at],
    );

    // console.log(result.rows[0])
    res.status(201).json({
      message: "User created successfully",
      data: {
        name,
        email,
        created_at,
        updated_at,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      message: error.message,
      error: error,
    });
  }
});

// Get All users Method
app.get("/api/users", async (req: Request, res: Response) => {
  try {
    const result = await pool.query(`
            SELECT * FROM users
            `);
    res.status(200).json({
      success: true,
      message: "Users retrieved successfully",
      data: result.rows,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
      error: error,
    });
  }
});

// Get a user Method
app.get("/api/users/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `
            SELECT * FROM users WHERE id=$1
            `,
      [id],
    );

    if (result.rows.length == 0) {
      res.status(404).json({
        success: false,
        message: "User Not Found",
      });

      res.status(200).json({
        success: true,
        message: "Single User retrieved successfully",
        data: result.rows,
      });
    }
  } catch (error: any) {
    res.status(404).json({
      success: false,
      message: error.message,
      error: error,
    });
  }
});

// Update a user method
app.put("/api/users/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, password, age, is_active } = req.body;
    const result = pool.query(
      `
            UPDATE users SET name=$1 , password=$2, age=$3, is_active=$4 WHERE id=${id} RETURNING *
            `,
      [name, password, age, is_active],
    );
    res.status(200).json({
        success: true,
        message: "User Updated successfully",
        data: (await result).rows[0]
    });
  } catch (error: any) {
    res.status(404).json({
      success: false,
      message: error.message,
      error: error,
    });
  }
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});

import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { GoogleSpreadsheet } from 'google-spreadsheet';
import { JWT } from 'google-auth-library';
import dotenv from 'dotenv';

dotenv.config();

const SPREADSHEET_ID = '1mdpW-Zt_f5nw1tRMwDv3eunCzyzZ_TmTtandT6sTSZg';

let cachedDoc: GoogleSpreadsheet | null = null;

async function getDoc() {
  if (cachedDoc) return cachedDoc;

  if (!process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || !process.env.GOOGLE_PRIVATE_KEY) {
    throw new Error('Google Service Account credentials are not configured in environment variables.');
  }

  const serviceAccountAuth = new JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  const doc = new GoogleSpreadsheet(SPREADSHEET_ID, serviceAccountAuth);
  await doc.loadInfo();
  cachedDoc = doc;
  return doc;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // API Routes
  app.get("/api/data", async (req, res) => {
    try {
      const doc = await getDoc();
      
      const getSheetRows = async (title: string) => {
        let sheet = doc.sheetsByTitle[title];
        if (!sheet) {
            // Create sheet if it doesn't exist
            sheet = await doc.addSheet({ title });
            return [];
        }
        const rows = await sheet.getRows();
        return rows.map(row => {
            const data = row.toObject();
            if (title === 'Invoices' && data.items) {
                try {
                    data.items = JSON.parse(data.items);
                } catch (e) {
                    data.items = [];
                }
            }
            return data;
        });
      };

      // Fetch all sheets in parallel
      const [products, suppliers, invoices, activityLogs] = await Promise.all([
        getSheetRows('Products'),
        getSheetRows('Suppliers'),
        getSheetRows('Invoices'),
        getSheetRows('ActivityLogs')
      ]);

      res.json({ products, suppliers, invoices, activityLogs });
    } catch (error: any) {
      console.error('Error fetching data from Google Sheets:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/sync", async (req, res) => {
    try {
      const { type, data } = req.body;
      const doc = await getDoc();
      let sheet = doc.sheetsByTitle[type];
      
      if (!sheet) {
          sheet = await doc.addSheet({ title: type });
      }

      await sheet.clear();
      if (data && data.length > 0) {
          const headers = Object.keys(data[0]);
          await sheet.setHeaderRow(headers);
          
          const rowsToSave = data.map((item: any) => {
              const row = { ...item };
              if (type === 'Invoices' && row.items && typeof row.items !== 'string') {
                  row.items = JSON.stringify(row.items);
              }
              return row;
          });
          
          await sheet.addRows(rowsToSave);
      }
      
      res.json({ success: true });
    } catch (error: any) {
      console.error('Error saving data to Google Sheets:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
    console.error("Failed to start server:", err);
});

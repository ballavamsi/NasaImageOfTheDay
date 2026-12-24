# NASA image of the day

NASA's Astronomy Picture of the Day, with the archive back to 16 June 1995. Live at https://nasa-iod.netlify.app

Built with Next.js. Data comes from `science.nasa.gov/wp-json/wp/v2/apod-basic`, which needs no API key.

## Run it

Needs Node 20.9 or newer.

    npm install
    npm run dev      # http://localhost:3000
    npm test
    npm run lint

Pushing to `main` deploys to Netlify.

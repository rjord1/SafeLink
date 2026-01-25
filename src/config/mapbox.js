import { setAccessToken } from '@rnmapbox/maps';

// Mapbox Access Token
// Get your token from: https://account.mapbox.com/access-tokens/
// Replace this with your own token
const MAPBOX_ACCESS_TOKEN = 'pk.eyJ1IjoicmpvcmQxIiwiYSI6ImNta3R5YzloazF0aGIzZnB4YmhmeWJ0Z3AifQ.cI_FutOPKrUhjtujGdDKFw';

// Initialize Mapbox with access token
setAccessToken(MAPBOX_ACCESS_TOKEN);

export { MAPBOX_ACCESS_TOKEN };

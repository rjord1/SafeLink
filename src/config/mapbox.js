import { setAccessToken } from '@rnmapbox/maps';

// Mapbox Access Token
// Get your token from: https://account.mapbox.com/access-tokens/
// Replace this with your own token
const MAPBOX_ACCESS_TOKEN = 'pk.eyJ1IjoicmpvcmQxIiwiYSI6ImNta3Uzcm1vaTF4OGszbnBycmUyaDd2Nm8ifQ.-ltk6VQ3t5bhDopdPsoIhA';

// Initialize Mapbox with access token
setAccessToken(MAPBOX_ACCESS_TOKEN);

export { MAPBOX_ACCESS_TOKEN };

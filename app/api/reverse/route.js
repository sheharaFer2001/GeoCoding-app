export async function GET(request){

    const {searchParams} = new URL(request.url)
    const lat = searchParams.get('lat')
    const lon = searchParams.get('lon')


    if(!lat || !lon){

        return Response.json({error: 'lat and lon are required'},{status:400})
    }

    const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`,

        {
            headers: {
                'User-Agent': 'GeocodingApp/1.0'
            }
        }
    )
        const data = await response.json();

        return Response.json(data);
    
}
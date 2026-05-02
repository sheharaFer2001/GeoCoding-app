export async function GET(request){
    const {searchParams} = new URL(request.url)
    const query = searchParams.get('q')

    if(!query){
        return Response.json({error: 'query is required'},{status:400})
    }

    const response = await fetch(
         `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`,
         {
            headers: {
                'User-Agent': 'GeocodingApp/1.0' 
            }
         }
    )

    const data = await response.json()

    if(data.length === 0){
        return Response.json({error: 'No results found'},{status:404})
    }

    return Response.json(data[0])
}
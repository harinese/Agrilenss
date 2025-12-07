def get_weather_data(lat, lon):
    # Mock: assume tropical, recent rain
    return {
        'recent_rainfall': 25.5,  # mm last 7d
        'humidity': 75,  # %
        'forecast': 'Rainy next 3 days'
    }
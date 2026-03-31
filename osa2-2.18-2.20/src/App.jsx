import { useState, useEffect } from 'react'
import axios from 'axios'

const api_key = import.meta.env.VITE_SOME_KEY

const App = () => {
  const [countries, setCountries] = useState([])
  const [search, setSearch] = useState('')
  const [selectedCountry, setSelectedCountry] = useState(null)
  const [weather, setWeather] = useState(null)
  const [weatherError, setWeatherError] = useState(null)

  const handleSearchChange = (event) => {
    setSearch(event.target.value)
    setSelectedCountry(null)
    setWeather(null)
    setWeatherError(null)
  }

  useEffect(() => {
    axios
      .get('https://studies.cs.helsinki.fi/restcountries/api/all')
      .then(response => {
        setCountries(response.data)
      })
  }, [])

  const filteredCountries = countries.filter(country =>
    country.name.common
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  )

  const countryToShow =
    selectedCountry
      ? selectedCountry
      : filteredCountries.length === 1
      ? filteredCountries[0]
      : null

  useEffect(() => {
    if (!countryToShow || !countryToShow.capitalInfo?.latlng) {
      return
    }

    const [lat, lon] = countryToShow.capitalInfo.latlng

    axios
      .get(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${api_key}&units=metric`
      )
      .then(response => {
        setWeather(response.data)
        setWeatherError(null)
      })
      .catch(() => {
        setWeather(null)
        setWeatherError('Weather data could not be loaded')
      })
  }, [countryToShow])

  return (
    <div>
      <div>
        find countries:{' '}
        <input value={search} onChange={handleSearchChange} />
      </div>

      {search.trim() === '' ? null : filteredCountries.length > 10 ? (
        <p>Too many matches, specify another filter</p>
      ) : countryToShow ? (
        <div>
          <h2>{countryToShow.name.common}</h2>
          <p>Capital {countryToShow.capital[0]}</p>
          <p>Area {countryToShow.area}</p>

          <h3>Languages</h3>
          <ul>
            {Object.values(countryToShow.languages).map(language => (
              <li key={language}>{language}</li>
            ))}
          </ul>

          <img
            src={countryToShow.flags.png}
            alt={`Flag of ${countryToShow.name.common}`}
            width="150"
          />

          <h3>Weather in {countryToShow.capital[0]}</h3>

          {weatherError ? (
            <p>{weatherError}</p>
          ) : weather ? (
            <div>
              <p>Temperature {weather.main.temp} Celsius</p>
              <img
                src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
                alt={weather.weather[0].description}
              />
              <p>Wind {weather.wind.speed} m/s</p>
            </div>
          ) : (
            <p>Loading weather...</p>
          )}
        </div>
      ) : filteredCountries.length > 1 ? (
        <ul>
          {filteredCountries.map(country => (
            <li key={country.name.common}>
              {country.name.common}{' '}
              <button onClick={() => setSelectedCountry(country)}>show</button>
            </li>
          ))}
        </ul>
      ) : (
        <p>No matches found</p>
      )}
    </div>
  )
}

export default App
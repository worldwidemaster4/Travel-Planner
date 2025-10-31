
import React from 'react';
import type { Itinerary } from '../types';
import { 
  MuseumIcon, FoodIcon, OutdoorIcon, HistoryIcon, ArtIcon, ShoppingIcon, 
  NightlifeIcon, TechnologyIcon, DefaultIcon, WeatherIcon, MapPinIcon, 
  TransportIcon, FlightIcon, HotelIcon, StarIcon 
} from './icons';

interface ItineraryDisplayProps {
  itinerary: Itinerary;
}

const CategoryIcon: React.FC<{ category: string }> = ({ category }) => {
  const cat = category.toLowerCase();
  if (cat.includes('museum')) return <MuseumIcon />;
  if (cat.includes('food') || cat.includes('restaurant') || cat.includes('cafe')) return <FoodIcon />;
  if (cat.includes('outdoor') || cat.includes('park') || cat.includes('nature')) return <OutdoorIcon />;
  if (cat.includes('history') || cat.includes('historic')) return <HistoryIcon />;
  if (cat.includes('art') || cat.includes('gallery')) return <ArtIcon />;
  if (cat.includes('shop')) return <ShoppingIcon />;
  if (cat.includes('night') || cat.includes('bar')) return <NightlifeIcon />;
  if (cat.includes('tech')) return <TechnologyIcon />;
  return <DefaultIcon />;
};

const ItineraryDisplay: React.FC<ItineraryDisplayProps> = ({ itinerary }) => {
  
  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString + 'T00:00:00').toLocaleDateString(undefined, options);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {(itinerary.flightRecommendation || itinerary.hotelRecommendation) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {itinerary.flightRecommendation && (
            <div className="bg-slate-800 rounded-lg p-6 shadow-md border border-slate-700 flex items-start gap-4">
              <FlightIcon />
              <div className="flex-1">
                <h3 className="text-xl font-bold text-sky-300">Flight Recommendation</h3>
                <p className="text-slate-400 mt-1 text-sm">{itinerary.flightRecommendation.details}</p>
                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-200">
                  <span><strong>Airline:</strong> {itinerary.flightRecommendation.airline}</span>
                  <span><strong>Duration:</strong> {itinerary.flightRecommendation.duration}</span>
                  <span><strong>Price:</strong> ${itinerary.flightRecommendation.price.toFixed(2)}</span>
                </div>
                <a href={itinerary.flightRecommendation.booking_url} target="_blank" rel="noopener noreferrer" className="inline-block mt-4 bg-sky-600 hover:bg-sky-700 text-white font-bold py-2 px-4 rounded-lg text-sm transition-colors">
                  Check Flights
                </a>
              </div>
            </div>
          )}
          {itinerary.hotelRecommendation && (
            <div className="bg-slate-800 rounded-lg p-6 shadow-md border border-slate-700 flex items-start gap-4">
              <HotelIcon />
              <div className="flex-1">
                <h3 className="text-xl font-bold text-rose-300">Hotel Recommendation</h3>
                <p className="text-slate-400 mt-1 text-sm">{itinerary.hotelRecommendation.details}</p>
                 <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-200">
                  <span><strong>Hotel:</strong> {itinerary.hotelRecommendation.name}</span>
                  <span><strong>Rating:</strong> <StarIcon rating={itinerary.hotelRecommendation.rating} /></span>
                  <span><strong>Price:</strong> ${itinerary.hotelRecommendation.price_per_night.toFixed(2)}/night</span>
                </div>
                <a href={itinerary.hotelRecommendation.booking_url} target="_blank" rel="noopener noreferrer" className="inline-block mt-4 bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 px-4 rounded-lg text-sm transition-colors">
                  Book Hotel
                </a>
              </div>
            </div>
          )}
        </div>
      )}

      {itinerary.itinerary.map((dayPlan) => (
        <div key={dayPlan.day} className="bg-slate-800 rounded-lg p-6 shadow-md border border-slate-700">
          <div className="border-b border-slate-600 pb-4 mb-6">
            <div className="flex justify-between items-start flex-wrap gap-4">
              <div>
                <h2 className="text-2xl font-bold text-indigo-300">Day {dayPlan.day}: {dayPlan.theme}</h2>
                <p className="text-slate-400">{formatDate(dayPlan.date)}</p>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex items-center bg-slate-700/50 px-3 py-1.5 rounded-lg text-sm">
                  <WeatherIcon forecast={dayPlan.weather_forecast} />
                  <span className="text-slate-300">{dayPlan.weather_forecast}</span>
                </div>
                <a href={dayPlan.map_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm font-semibold text-slate-200 transition-colors">
                  <MapPinIcon />
                  View Route on Map
                </a>
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
            {dayPlan.activities.map((activity, index) => (
              <React.Fragment key={index}>
                {/* Transportation Leg */}
                <div className="flex items-center">
                  <TransportIcon mode={activity.transportation.mode} />
                  <div className="flex-1 border-t-2 border-dashed border-slate-600"></div>
                  <div className="mx-4 text-center">
                    <p className="text-sm font-semibold text-cyan-300">{activity.transportation.mode} &middot; {activity.transportation.travel_time}</p>
                    <p className="text-xs text-slate-400">{activity.transportation.details}</p>
                  </div>
                  <div className="flex-1 border-t-2 border-dashed border-slate-600"></div>
                </div>

                {/* Activity Card */}
                <div className="flex items-start">
                   <div className="mr-4">
                    <CategoryIcon category={activity.category} />
                   </div>
                  <div className="flex-1 bg-slate-700/50 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-lg text-slate-100">{activity.name}</h3>
                        <p className="text-sm text-cyan-300">{activity.time}</p>
                      </div>
                      <span className="text-sm font-medium bg-slate-600 text-slate-200 px-2 py-1 rounded-md">
                        ${activity.estimated_cost.toFixed(2)}
                      </span>
                    </div>
                    <p className="mt-2 text-slate-300">{activity.description}</p>
                    {activity.booking_recommendation && (
                      <p className="mt-3 text-xs text-amber-300 bg-amber-900/20 p-2 rounded-lg border border-amber-800/50">
                        <strong className="font-semibold">Tip:</strong> {activity.booking_recommendation}
                      </p>
                    )}
                  </div>
                </div>
              </React.Fragment>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-600">
             <p className="text-slate-400 italic">{dayPlan.daily_summary}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ItineraryDisplay;

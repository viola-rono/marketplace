import { Search, MapPin, Globe } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { countries } from '@/data/mock';

interface SearchBarProps {
  query: string;
  location: string;
  country: string;
  onQueryChange: (v: string) => void;
  onLocationChange: (v: string) => void;
  onCountryChange: (v: string) => void;
}

export default function SearchBar({ query, location, country, onQueryChange, onLocationChange, onCountryChange }: SearchBarProps) {
  return (
    <div className="space-y-2 p-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search products..."
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          className="pl-9 bg-card"
        />
      </div>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <MapPin className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            placeholder="Location"
            value={location}
            onChange={(e) => onLocationChange(e.target.value)}
            className="pl-8 text-sm bg-card h-9"
          />
        </div>
        <div className="relative flex-1">
          <Globe className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <select
            value={country}
            onChange={(e) => onCountryChange(e.target.value)}
            className="w-full h-9 pl-8 pr-3 text-sm rounded-md border border-input bg-card text-foreground"
          >
            <option value="">All Countries</option>
            {countries.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

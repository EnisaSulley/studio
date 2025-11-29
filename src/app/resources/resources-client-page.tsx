'use client';

import { useState, useMemo } from 'react';
import { mockResources } from '@/lib/resources-data';
import type { Resource } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Phone, Globe, MapPin, Building } from 'lucide-react';

export function ResourcesClientPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [countryFilter, setCountryFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const uniqueCountries = useMemo(() => ['all', ...Array.from(new Set(mockResources.map(r => r.country)))], []);
  const resourceTypes = ['all', 'hotline', 'legal', 'medical', 'psychosocial'];

  const filteredResources = useMemo(() => {
    return mockResources.filter(resource => {
      const matchesSearch =
        resource.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.city.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCountry = countryFilter === 'all' || resource.country === countryFilter;
      const matchesType = typeFilter === 'all' || resource.type === typeFilter;
      
      return matchesSearch && matchesCountry && matchesType;
    });
  }, [searchTerm, countryFilter, typeFilter]);

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-4 flex flex-col md:flex-row gap-4">
          <Input
            placeholder="Search by name, city, or keyword..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-grow"
          />
          <div className="flex gap-4">
            <Select value={countryFilter} onValueChange={setCountryFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Filter by country" />
              </SelectTrigger>
              <SelectContent>
                {uniqueCountries.map(country => (
                  <SelectItem key={country} value={country}>
                    {country === 'all' ? 'All Countries' : country}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                {resourceTypes.map(type => (
                  <SelectItem key={type} value={type}>
                    {type === 'all' ? 'All Types' : type.charAt(0).toUpperCase() + type.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredResources.map(resource => (
          <Card key={resource.id} className="flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="w-5 h-5 text-primary"/>
                {resource.name}
              </CardTitle>
              <CardDescription className="capitalize">
                <span className="font-semibold text-primary">{resource.type}</span> - {resource.city}, {resource.country}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
              <p className="text-sm text-muted-foreground">{resource.details}</p>
            </CardContent>
            <CardContent className="flex flex-wrap gap-4 text-sm">
              {resource.phone && (
                <a href={`tel:${resource.phone}`} className="flex items-center gap-1 hover:text-primary transition-colors">
                  <Phone className="w-4 h-4" /> {resource.phone}
                </a>
              )}
              {resource.website && (
                <a href={resource.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary transition-colors">
                  <Globe className="w-4 h-4" /> Website
                </a>
              )}
            </CardContent>
          </Card>
        ))}
        {filteredResources.length === 0 && (
          <div className="col-span-full text-center text-muted-foreground py-10">
            <p>No resources found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}

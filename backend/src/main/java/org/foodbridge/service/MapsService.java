package org.foodbridge.service;

public interface MapsService {
    double calculateDistance(double lat1, double lng1, double lat2, double lng2);
    boolean validateCoordinates(double latitude, double longitude);
}

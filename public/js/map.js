
mapboxgl.accessToken = mapToken;

if (
      typeof listing === "undefined"
      || !listing.geometry
      || !Array.isArray(listing.geometry.coordinates)
      || listing.geometry.coordinates.length !== 2
      || listing.geometry.coordinates.some((coordinate) => !Number.isFinite(coordinate))
) {
      console.error("Listing map data is missing.");
} else {
      const map = new mapboxgl.Map({
            container: "map",
            style: "mapbox://styles/mapbox/streets-v12",
            center: listing.geometry.coordinates,
            zoom: 9
      });

      const popup = new mapboxgl.Popup({ offset: 25 });
      const popupContent = document.createElement("div");
      const popupTitle = document.createElement("h4");
      const popupLocation = document.createElement("p");

      popupTitle.textContent = listing.title;
      popupLocation.textContent =
            `${listing.location}${listing.country ? `, ${listing.country}` : ""}`;
      popupContent.append(popupTitle, popupLocation);
      popup.setDOMContent(popupContent);

      const locationName =
            `${listing.location}${listing.country ? `, ${listing.country}` : ""}`;
      const markerElement = document.createElement("div");
      markerElement.className = "map-marker";
      markerElement.setAttribute("aria-label", locationName);
      const markerIcon = document.createElement("i");
      markerIcon.className = "fa-solid fa-location-dot map-marker-icon";
      markerIcon.setAttribute("aria-hidden", "true");
      const markerLabel = document.createElement("span");
      markerLabel.className = "map-marker-label";
      markerLabel.textContent = locationName;
      markerElement.append(markerIcon, markerLabel);

      new mapboxgl.Marker({ element: markerElement, anchor: "bottom" })
            .setLngLat(listing.geometry.coordinates)
            .setPopup(popup)
            .addTo(map);

      map.on("load", () => popup.addTo(map));
}

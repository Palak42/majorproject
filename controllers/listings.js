const Listing = require("../models/listing");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

const geocodeListingLocation = async (location, country) => {
      if (!mapToken) throw new Error("MAP_TOKEN is missing");

      const query = [location, country].filter(Boolean).join(", ");
      const response = await geocodingClient.forwardGeocode({
            query,
            limit: 1
      }).send();

      const feature = response.body.features?.[0];
      if (!feature?.geometry) {
            throw new Error(`Location could not be found: ${query}`);
      }

      return feature.geometry;
};

module.exports.index = async (req, res) => {
      const { search, category } = req.query;
      const filters = {};

      if (search && search.trim()) {
            const searchText = search.trim();
            const searchPattern = new RegExp(searchText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
            filters.$or = [
                  { title: searchPattern },
                  { location: searchPattern },
                  { country: searchPattern },
                  { description: searchPattern }
            ];
      }

      if (category) filters.category = category;

      const allListings = await Listing.find(filters);
      res.render("listings/index.ejs", {
            allListings,
            searchQuery: search ? search.trim() : "",
            activeCategory: category || ""
      });

};

module.exports.renderNewForm = (req, res) => {
      res.render("listings/new.ejs")
};

module.exports.showListing = async (req, res) => {
      let { id } = req.params;
      const listing = await Listing.findById(id).populate({
            path: "reviews", populate: {
                  path: "author",
            },
      })
            .populate("owner");
      if (!listing) {
            req.flash("error", "Listing you requested for does not exist!");
            return res.redirect("/listings");
      }

      if (!listing.geometry?.coordinates?.length) {
            try {
                  listing.geometry = await geocodeListingLocation(listing.location, listing.country);
                  await listing.save();
            } catch (err) {
                  console.log("Unable to geocode listing:", err.message);
            }
      }

      res.render("listings/show.ejs", { listing })
};

module.exports.createListing = async (req, res, next) => {
      const newListing = new Listing(req.body.listing);
      if (req.file) {
            newListing.image = {
                  url: req.file.path,
                  filename: req.file.filename,
            };
      }
      newListing.owner = req.user._id;

      try {
            newListing.geometry = await geocodeListingLocation(
                  req.body.listing.location,
                  req.body.listing.country
            );
            await newListing.save();
            req.flash("success", "New Listing Created!");
            res.redirect("/listings");
      } catch (err) {
            req.flash("error", err.message);
            res.redirect("/listings/new");
      }

};

module.exports.renderEditForm = async (req, res) => {
      let { id } = req.params;
      const listing = await Listing.findById(id);
      if (!listing) {
            req.flash("error", "Listing you requested for does not exist!");
            return res.redirect("/listings");
      }

      let originalImageUrl = listing.image.url;
      originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_300,h_300");
      res.render("listings/edit.ejs", { listing, originalImageUrl });
};

module.exports.updateListing = async (req, res) => {
      let { id } = req.params;
      const listingUpdates = { ...req.body.listing };
      delete listingUpdates.image;
      const listing = await Listing.findById(id);
      Object.assign(listing, listingUpdates);

      try {
            listing.geometry = await geocodeListingLocation(
                  listing.location,
                  listing.country
            );
      } catch (err) {
            req.flash("error", err.message);
            return res.redirect(`/listings/${id}/edit`);
      }

      await listing.save();
      if (req.file) {
            await Listing.findByIdAndUpdate(id, {
                  image: {
                        url: req.file.path,
                        filename: req.file.filename,
                  },
            });
      }
      req.flash("success", "Listing Updated!")
      res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
      let { id } = req.params;
      let deletedListing = await Listing.findByIdAndDelete(id);
      console.log(deletedListing);
      req.flash("success", "Listing Deleted!")
      res.redirect("/listings")
}


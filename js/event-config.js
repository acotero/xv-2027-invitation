/* =====================================================
   XV-2027 | Event Configuration
   Version: 0.7
   ===================================================== */

const EventConfig = Object.freeze({

    projectId: "XV-2027",

    version: "0.7",

    timezone: "America/Indiana/Indianapolis",

    quinceanera: Object.freeze({
        birthday: "2027-03-21"
    }),

    celebration: Object.freeze({
        confirmed: false,
        date: null,
        startTime: null,
        endTime: null,
        startAt: null,
        endAt: null
    }),

    ceremony: Object.freeze({
        enabled: true,
        confirmed: false,
        name: null,
        address: null,
        city: "Columbus",
        state: "Indiana",
        country: "USA",
        startAt: null,
        endAt: null,
        mapsUrl: null
    }),

    reception: Object.freeze({
        enabled: true,
        confirmed: false,
        name: null,
        address: null,
        city: "Columbus",
        state: "Indiana",
        country: "USA",
        startAt: null,
        endAt: null,
        mapsUrl: null
    }),

    features: Object.freeze({
        countdown: true,
        maps: true,
        calendar: true
    })

});

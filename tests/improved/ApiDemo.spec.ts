import { test, expect } from '@playwright/test'
const baseUrl = 'https://restful-booker.herokuapp.com';
const NewBooking =
    {
        "firstname": "Sundram",
        "lastname": "post test",
        "totalprice": 5000,
        "depositpaid": true,
        "bookingdates": {
            "checkin": "2026-12-10",
            "checkout": "2026-12-12"
        },
        "additionalneeds": "Breakfast"
    }

test('Check Get api Request', async function ({ request }) {

    const response = await request.get(`${baseUrl}/booking`);
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);
    expect(body[0]).toHaveProperty('bookingid');


})

test('Fetch one booking from Get method', async function ({ request }) {
    const response = await request.get(`${baseUrl}/booking`);
    expect(response.status()).toBe(200);
    const body = await response.json();

    const id = body[0].bookingid;
    const bookingresponse = await request.get(`${baseUrl}/booking/${id}`);
    expect(bookingresponse.status()).toBe(200);
    const bookingbody = await bookingresponse.json();

    expect(bookingbody).toHaveProperty('firstname');
    expect(bookingbody).toHaveProperty('lastname');
    expect(typeof bookingbody.totalprice).toBe('number');
    expect(bookingbody.bookingdates).toHaveProperty('checkin');
    expect(bookingbody.bookingdates).toHaveProperty('checkout');
})

test('Create post request', async function ({ request }) {

    

    const createpost = await request.post(`${baseUrl}/booking`, {
        data: NewBooking
    });
    expect(createpost.status()).toBe(200);
    const postBody = await createpost.json();
    expect(typeof postBody.bookingid).toBe('number');
    expect(postBody.booking.firstname).toBe('Sundram');

    const id = postBody.bookingid;
    const bookingresponse = await request.get(`${baseUrl}/booking/${id}`);
    expect(bookingresponse.status()).toBe(200);
    const bookingbody = await bookingresponse.json();

    // expect(bookingbody.firstname).toBe(NewBooking.firstname);
    // expect(bookingbody.lastname).toBe(NewBooking.lastname);
    // expect(bookingbody.totalprice).toBe(NewBooking.totalprice);
    // expect(bookingbody.bookingdates.checkin).toBe(NewBooking.bookingdates.checkin);
    // expect(bookingbody.bookingdates.checkout).toBe(NewBooking.bookingdates.checkout);

    //expect(bookingbody).toEqual(NewBooking);
})


test('Update and delete booking with auth token', async function ({ request }) {

    const authResponse = await request.post(`${baseUrl}/auth`, {
        data: { username: 'admin', password: 'password123' }
    })


    expect(authResponse.status()).toBe(200);

    const authbody = await authResponse.json();
    expect(typeof authbody.token).toBe('string');
    const token = authbody.token;

    const createpost = await request.post(`${baseUrl}/booking`, {
        data: NewBooking
    });
    expect(createpost.status()).toBe(200);
    const postBody = await createpost.json();
    expect(typeof postBody.bookingid).toBe('number');
    expect(postBody.booking.firstname).toBe('Sundram');
    const id = postBody.bookingid;

    const updateBooking = { ...NewBooking, lastname: 'updated', totalprice: 999 };
    const updatedResponse = await request.put(`${baseUrl}/booking/${id}`, {
        headers: { Cookie: `token=${token}` },
        data: updateBooking
    });

    expect(updatedResponse.status()).toBe(200);
    const updatedBody = await updatedResponse.json();
    expect(updatedBody.lastname).toBe(updateBooking.lastname);
    expect(updatedBody.totalprice).toBe(updateBooking.totalprice);



    const updatedResponsewithwrongToken = await request.put(`${baseUrl}/booking/${id}`, {
        headers: { Cookie: 'token=wrong' },
        data: updateBooking
    });
    expect(updatedResponsewithwrongToken.status()).toBe(403);


    const deleteResponse = await request.delete(`${baseUrl}/booking/${id}`, {
        headers: { Cookie: `token=${token}` }
    });
    expect(deleteResponse.status()).toBe(201);


    const bookingresponse = await request.get(`${baseUrl}/booking/${id}`);
    expect(bookingresponse.status()).toBe(404);

})



test('Booking ids are unique', async function ({ request }) {

    const response = await request.get(`${baseUrl}/booking`);
    expect(response.status()).toBe(200);
    const body = await response.json();
    const ids = body.map((booking: { bookingid: number }) => booking.bookingid);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
})

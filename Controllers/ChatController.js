//const { request } = require("express");
const mongoose = require("mongoose");

const tryTocatchFn = require("../middleware/tryToCatchFn");
const ErrorResponse = require("../helper/errorResponse");

const { request } = require("express");

const { Configuration, OpenAIApi } = require("openai");

const configuration = new Configuration({
	apiKey: process.env.OPENAI_API_KEY,
});
const openai = new OpenAIApi(configuration);

let conversationId;

// Create and Save a new openai
exports.create = tryTocatchFn(async (req, res, next) => {
	// validate request
	const { message } = req.body;

	if (!message) {
		return next(
			new ErrorResponse(`Please provide data! wrong data!`, 400, false)
		);
	}

	// Create a openai

	const response = await openai.createCompletion({
		model: "text-davinci-003",
		prompt: message,
		temperature: 0,
		top_p: 1,
		frequency_penalty: 0,
		presence_penalty: 0,
		max_tokens: 1024,
		//stop: ["\n"],
		// context: conversationId ? { conversation_id: conversationId } : undefined,
	});

	//return response;
	// console.log(response);
	// response
	// 	.then((data) => {
	// 		const message = { message: data.data.choices[0].text.trim() };
	// 		res.send(message);
	// 		res.status(200).json({ success: true, data: message });
	// 	})
	// 	.catch((err) => {
	// 		// res.send(err);
	// 		res.status(200).json({ success: true, data: err });
	// 	});

	// Store the conversation ID for the next API request
	// conversationId = response.conversationId;

	// //return 200 response with data
	const data = {
		message: response.data.choices[0].text.trim(),
		conversationId: response.data.id,
	};
	// res.status(200).json({ success: true, data: data });

	// console.log(response);

	res.status(200).json(data);
});

// update a openai by the id in the request
exports.update = tryTocatchFn(async (req, res, next) => {
	// validate request
	const { followUpQuestion } = req.body;
	const { conversationId } = req.params;


	if (!followUpQuestion) {
		return next(
			new ErrorResponse(`Please provide data! wrong data!`, 400, false)
		);
	}

	// Create a openai

	const response = await openai.createCompletion({
		model: "text-davinci-003",
		prompt: followUpQuestion,
		temperature: 0,
		top_p: 1,
		frequency_penalty: 0,
		presence_penalty: 0,
		max_tokens: 1024,
		//stop: ["\n"],
		context: (id) => conversationId,
	});

	//return response;

	//return 200 response with data
	const data = {
		message: response.data.choices[0].text.trim(),
		conversationId,
	};
	res.status(200).json({ success: true, data: data });
});

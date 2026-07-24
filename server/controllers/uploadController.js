/**
 * PolyLib - ImgBB Image Upload Controller
 * Proxies image uploads to ImgBB using server-side process.env.IMGBB_API_KEY.
 * NEVER exposes IMGBB_API_KEY to the client browser.
 */

import axios from 'axios';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const uploadCoverImage = asyncHandler(async (req, res) => {
  const apiKey = process.env.IMGBB_API_KEY;

  if (!apiKey || apiKey === 'your_imgbb_api_key_here') {
    return ApiResponse.error(
      res,
      'IMGBB_API_KEY is not configured on the server. Please add your key to server/.env',
      500
    );
  }

  if (!req.file) {
    return ApiResponse.error(res, 'No image file provided for upload.', 400);
  }

  try {
    // Convert memory buffer to base64 string for ImgBB API
    const base64Image = req.file.buffer.toString('base64');

    const params = new URLSearchParams();
    params.append('image', base64Image);
    if (req.body.title) {
      params.append('name', req.body.title);
    }

    const imgbbRes = await axios.post(
      `https://api.imgbb.com/1/upload?key=${apiKey}`,
      params,
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        timeout: 15000
      }
    );

    if (imgbbRes.data && imgbbRes.data.success) {
      const data = imgbbRes.data.data;
      return ApiResponse.success(
        res,
        {
          url: data.url,
          displayUrl: data.display_url,
          thumbUrl: data.thumb?.url || data.url,
          deleteUrl: data.delete_url,
          size: data.size,
          mime: data.mime
        },
        'Cover image uploaded successfully to ImgBB.',
        201
      );
    }

    return ApiResponse.error(res, 'ImgBB image upload failed.', 500);
  } catch (err) {
    console.error('ImgBB Upload Error:', err.response?.data || err.message);
    const msg = err.response?.data?.error?.message || err.message || 'Image upload failed';
    return ApiResponse.error(res, `Image upload service error: ${msg}`, 500);
  }
});

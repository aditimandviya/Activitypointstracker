## Packages
recharts | Beautiful data visualization for the pie chart
react-circular-progressbar | (Will use custom SVG for maximum aesthetic control, no package needed)
react-hook-form | Form state management
@hookform/resolvers | Form validation with Zod
lucide-react | Icons

## Notes
- Documents API requires `multipart/form-data` for file uploads. The browser will automatically set the appropriate `Content-Type` header with the boundary when passing `FormData` to `fetch`.
- Extracted and uploaded PDFs are available at the `/uploads/<filename>` path.
- The `pageNumbers` field in the extraction form accepts a comma-separated string (e.g., "1, 3, 5") and converts it to a number array before submitting to the backend.

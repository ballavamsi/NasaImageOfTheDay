import DatePicker from "../components/DatePicker";

export default function NotFound() {
  return (
    <div className="status">
      <h1>No picture here</h1>
      <p>That day has no picture, or NASA could not be reached. Try another date.</p>
      <DatePicker />
    </div>
  );
}

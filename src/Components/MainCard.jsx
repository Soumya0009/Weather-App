import Card from "react-bootstrap/Card";
import "./MainCard.css";
import SunTimes from "../SunTimes";

function MainCard() {
  return (
    <div className="mainCard">
      <div className="card">
        <h1>Main Card</h1>
      </div>

      <div className="astro">
        {/* <h1>Astro Card</h1> */}
        <SunTimes 
        lat={20.2333} lon={85.8333}
        />
      </div>
      
      <div className="days">
        <h1>Days card</h1>
      </div>

      <div className="clouds">
        <h1>Clouds card</h1>
      </div>
    </div>
  );
}

export default MainCard;

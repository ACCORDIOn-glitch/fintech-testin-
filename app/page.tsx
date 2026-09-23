"use client";

import { useCallback, useState } from "react";
import SmoothScroll from "../components/SmoothScroll";
import Navigation from "../components/Navigation";
import LoadingScreen from "../components/LoadingScreen";
import FixedBottleStage from "../components/three/FixedBottleStage";
import Opening from "../components/sections/Opening";
import BottleMoment from "../components/sections/BottleMoment";
import Variants from "../components/sections/Variants";
import Origin from "../components/sections/Origin";
import Making from "../components/sections/Making";
import Collection from "../components/sections/Collection";
import Statement from "../components/sections/Statement";
import Finale from "../components/sections/Finale";

export default function Home() {
  const [started, setStarted] = useState(false);
  const done = useCallback(() => setStarted(true), []);

  return (
    <SmoothScroll>
      <div className="grain relative">
        {!started && <LoadingScreen onDone={done} />}
        <Navigation started={started} />
        <FixedBottleStage started={started} />

        <main id="journey" className="relative z-[10]">
          <Opening started={started} />
          <BottleMoment />
          <Variants />
          <Origin />
          <Making />
          <Collection />
          <Statement />
          <Finale />
        </main>
      </div>
    </SmoothScroll>
  );
}

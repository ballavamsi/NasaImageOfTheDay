import Card from "./Card";
import styles from "../styles/CardsGrid.module.css";
import React, { useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import moment from "moment";
import Loading from "./Loading";

const CardsGrid = ({ images }) => {
  const [cards, setCards] = useState(images);
  const [hasMore, setHasMore] = useState(images.length > 0);

  const getMoreImages = async () => {
    let endDate = moment(cards[cards.length - 1].date)
      .add(-1, "days")
      .format("YYYY-MM-DD");

    try {
      const res = await fetch(`/api/range/${endDate}`);
      const data = await res.json();

      // An empty page means we've hit the start of the archive, or NASA is
      // unavailable. Either way, stop asking so the loader doesn't spin forever.
      if (!Array.isArray(data) || data.length === 0) {
        setHasMore(false);
        return;
      }

      data.sort((a, b) => moment(b.date).diff(moment(a.date)));
      setCards([...cards, ...data]);
    } catch (err) {
      console.error("Failed to load more images:", err);
      setHasMore(false);
    }
  };

  return (
    <InfiniteScroll
      dataLength={cards.length}
      next={getMoreImages}
      hasMore={hasMore}
      loader={<Loading />}
      endMessage={
        <p style={{ textAlign: "center" }}>
          <b>Yay! You have seen it all</b>
        </p>
      }
    >
      <div className={styles.grid_items}>
        {cards.map((card) => (
          <Card key={card.date} data={card} className={styles.grid_item}></Card>
        ))}
      </div>
    </InfiniteScroll>
  );
};

export default CardsGrid;

import Image from "next/image";
import Meta from "../../components/Meta";
import styles from "../../styles/About.module.css";

const About = () => (
  <article className={styles.page}>
    <Meta title="About - NASA image of the day" path="/about" />
    <blockquote className={styles.quote}>“I code with passion.”</blockquote>
    <figure className={styles.photo}>
      <Image src="https://ballavamsi.com/assets/mid-image-section.png" alt="Balla Vamsi Srinivas" width={640} height={490} sizes="(min-width: 860px) 40vw, 100vw" />
    </figure>
    <div className={styles.text}>
      <h1>Balla Vamsi Srinivas</h1>
      <p>
        An Architect and Lead with 10 years of experience in Microsoft technologies and frontend. I love to
        explore and do projects which give me knowledge and also sometimes for fun.
      </p>
      <a className="button" href="https://ballavamsi.com" target="_blank" rel="noopener noreferrer">
        ballavamsi.com ↗
      </a>
    </div>
  </article>
);

export default About;

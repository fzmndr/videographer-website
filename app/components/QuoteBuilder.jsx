import { motion } from "framer-motion";
import { staggerWrap, itemVariants, viewportDefault } from "../lib/motion";

const WHATSAPP_NUMBER = "6285775355771";

export default function Contact() {
  return (
    <section id="contact" className="section" aria-labelledby="contact-title">
      <div className="container">
        <motion.div
          className="contact contact--premium"
          variants={staggerWrap}
          initial="hidden"
          whileInView="show"
          viewport={viewportDefault}
        >
          <motion.div className="contact__intro" variants={itemVariants}>
            <p className="contact__eyebrow">Contact</p>

            <h2 id="contact-title" className="contact__title">
              Let’s create visuals with clarity, emotion, and intention.
            </h2>

            <p className="contact__text">
              Open to collaborations across a wide range of visual projects.
              Bring your ideas, and let’s shape them into something refined,
              intentional, and visually compelling.
            </p>

            <div className="contact__quick">
              <a
                href="mailto:dikadokipersonal@gmail.com"
                className="contact__quick-link"
                aria-label="Send an email to Dika Doki"
              >
                dikadokipersonal@gmail.com
              </a>

              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  "Hello Dika Doki, I would like to ask about your videography services."
                )}`}
                className="contact__quick-link"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with Dika Doki on WhatsApp"
              >
                WhatsApp
              </a>
            </div>
          </motion.div>

          <motion.div className="contact__card" variants={itemVariants}>
            <p className="contact__form-eyebrow">How to book</p>

            <ol style={{ paddingLeft: 20, lineHeight: 2 }}>
              <li>Pick your event date on the calendar.</li>
              <li>Build a package that fits your needs.</li>
              <li>Send it on WhatsApp to confirm.</li>
            </ol>

            <a href="#availability" className="btn btn--primary">
              Check dates
            </a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
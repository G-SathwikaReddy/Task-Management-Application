export default function Task({ task }) {
  return (
    <div style={styles.card}>
      <h4>{task.title}</h4>
      <p>{task.description}</p>
    </div>
  );
}

const styles = {
  card: {
    background: "#1f1f1f",
    color: "white",
    padding: 10,
    margin: 10,
    borderRadius: 8,
  },
};
import { useState } from 'react';

export default function Search() {
  let [form, setForm] = useState({ query: '', description: '' });

  //let [query, setQuery] = useState('');
  //let [description, setDescription] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    alert(`You searched for ${form.query}, ${form.description}`);
  };

  /*const handleChangeQuery = (event) => {
    console.log('Digitou uma letra');
    const value = event.target.value;
    setQuery(value);
  };*/
  const handleChange = (event) => {
    console.log('Digitou uma letra');
    const { name, value } = event.target;
    setForm((dadosForm) => ({
      ...dadosForm,
      [name]: value,
    }));
  };


  return (
    <form onSubmit={handleSubmit}>
      <label for="query">Consulta</label>
      <input
        type="text"
        name="query"
        value={form.query}
        onChange={handleChange}
      />
      <br />
      <label for="description">Descrição</label>
      <input
        type="text"
        name="description"
        value={form.description}
        onChange={handleChange}
      />
      <br />
      <button type="submit">Search</button>
    </form>
  );
}
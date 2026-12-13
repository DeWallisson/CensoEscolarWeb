import { useEffect, useState } from 'react';

export default function Search({ form, setForm, onSearch }) {
  //let [query, setQuery] = useState('');
  //let [description, setDescription] = useState('');
  // Estados locais para armazenar as listas vindas da API, UFs e Municípios da UF selecionada
  const [estados, setEstados] = useState([]);
  const [municipios, setMunicipios] = useState([]);

  // Executa uma vez ao montar o componente, carrega todas as UFs ordenadas por nome
  useEffect(() => {
    fetch('http://localhost:5000/estados?_sort=nome')
      .then((response) => response.json())
      .then((data) => setEstados(data))
      .catch((error) => console.log('Erro ao carregar estados:', error));
  }, []);

  // Executa sempre que form.co_uf muda, carrega apenas os municípios pertencentes a UF escolhida
  useEffect(() => {
    // Se nenhuma UF estiver selecionada, limpa a lista de municípios
    if (!form.co_uf) {
      setMunicipios([]);
      return;
    }

    // Filtra na API pelo relacionamento uf_id correspondente ao código da UF selecionada
    fetch(`http://localhost:5000/municipios?uf_id=${form.co_uf}&_sort=nome`)
      .then((response) => response.json())
      .then((data) => setMunicipios(data))
      .catch((error) => console.log('Erro ao carregar municípios:', error));
  }, [form.co_uf]);

  // Intercepta o envio do formulário <form onSubmit> e dispara a pesquisa no componente pai
  const handleSubmit = (event) => {
    event.preventDefault();
    if (onSearch) {
      onSearch(form);
    }
  };

  /*const handleChangeQuery = (event) => {
    console.log('Digitou uma letra');
    const value = event.target.value;
    setQuery(value);
  };*/

  // Atualiza dinamicamente os campos de texto ou número do estado form pelo atributo "name" do input
  const handleChange = (event) => {
    console.log('Digitou uma letra');
    const { name, value } = event.target;
    setForm((dadosForm) => ({
      ...dadosForm,
      [name]: value,
    }));
  };

  // Atualiza os 3 campos da UF (co_uf, sg_uf, no_uf) e limpa o município anterior ao trocar de estado
  const handleChangeUF = (event) => {
    const coUf = event.target.value;
    const estadoSelecionado = estados.find((est) => String(est.id) === String(coUf));

    setForm((dadosForm) => ({
      ...dadosForm,
      co_uf: estadoSelecionado ? estadoSelecionado.id : '',
      sg_uf: estadoSelecionado ? estadoSelecionado.sigla : '',
      no_uf: estadoSelecionado ? estadoSelecionado.nome : '',
      co_municipio: '',
      no_municipio: '',
    }));
  };

  // Atualiza os 2 campos do município (co_municipio e no_municipio) conforme a opção escolhida
  const handleChangeMunicipio = (event) => {
    const coMun = event.target.value;
    const munSelecionado = municipios.find((mun) => String(mun.id) === String(coMun));

    setForm((dadosForm) => ({
      ...dadosForm,
      co_municipio: munSelecionado ? munSelecionado.id : '',
      no_municipio: munSelecionado ? munSelecionado.nome : '',
    }));
  };

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="no_entidade">Nome da Instituição</label>
      <input
        type="text"
        name="no_entidade"
        value={form.no_entidade}
        onChange={handleChange}
      />
      <br />

      <label htmlFor="co_entidade">Código da Instituição</label>
      <input
        type="text"
        name="co_entidade"
        value={form.co_entidade}
        onChange={handleChange}
      />
      <br />

      <label htmlFor="co_uf">UF</label>
      <select
        name="co_uf"
        value={form.co_uf}
        onChange={handleChangeUF}
      >
        <option value="">Selecione uma UF</option>
        {estados.map((estado) => (
          <option key={estado.id} value={estado.id}>
            {estado.sigla} - {estado.nome}
          </option>
        ))}
      </select>
      <br />

      <label htmlFor="co_municipio">Município</label>
      <select
        name="co_municipio"
        value={form.co_municipio}
        onChange={handleChangeMunicipio}
      >
        <option value="">Selecione um município</option>
        {municipios.map((municipio) => (
          <option key={municipio.id} value={municipio.id}>
            {municipio.nome}
          </option>
        ))}
      </select>
      <br />

      <label htmlFor="nu_ano_censo">Ano do Censo</label>
      <input
        type="number"
        name="nu_ano_censo"
        value={form.nu_ano_censo}
        onChange={handleChange}
      />
      <br />

      <label htmlFor="qt_mat_bas">Matrículas Educação Básica</label>
      <input
        type="number"
        name="qt_mat_bas"
        value={form.qt_mat_bas}
        onChange={handleChange}
      />
      <br />
      {/* Botão que dispara o onSubmit e executa o filtro na listagem */}
      <button type="submit">Search</button>
    </form>
  );
}
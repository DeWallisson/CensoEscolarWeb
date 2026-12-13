import { useEffect, useState } from 'react';
import {
  Button,
  Col,
  Form,
  Modal,
  OverlayTrigger,
  Row,
  Table,
  Tooltip,
} from 'react-bootstrap';
import { FaPlus, FaTrash } from 'react-icons/fa';
import { FaMagnifyingGlass } from 'react-icons/fa6';
import Search from '../components/Search';

const InstituicaoEnsino = () => {
  // Lista de instituições de ensino exibida na tabela principal
  const [instituicoesEnsino, setInstituicoesEnsino] = useState([]);
  // Controla se o modal está aberto true ou fechado false
  const [show, setShow] = useState(false);
  // Texto digitado na barra de pesquisa rápida da tela principal
  const [termoBusca, setTermoBusca] = useState('');
  // Estados auxiliares para nome e código da instituição no formulário inferior do modal
  const [noEntidade, setNoEntidade] = useState('');
  const [coEntidade, setCoEntidade] = useState('');
  // Estrutura inicial do formulário com os campos da instituição, UF, município, ano e matrículas
  const estadoInicialForm = {
    no_entidade: '',
    co_entidade: '',
    no_uf: '',
    sg_uf: '',
    co_uf: '',
    no_municipio: '',
    co_municipio: '',
    nu_ano_censo: 2025,
    qt_mat_bas: 0,
  };
  // Estado que guarda os valores preenchidos no componente Search
  const [form, setForm] = useState(estadoInicialForm);

  const handleShow = () => setShow(!show);

  // Busca as instituições paginadas na API página 1, 10 registos por página e atualiza a tabela
  const listarInstituicoesEnsino = () => {
    console.log('Listando as IEs');

    fetch('http://localhost:5000/instituicoesensino?_page=1&_per_page=10')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Erro na resposta da API.');
        }
        return response.json();
      })
      .then((data) => {
        console.log(data);
        // Suporta tanto array direto como objeto paginado ({ data: [...] }) do json-server
        const lista = Array.isArray(data) ? data : (data.data ?? []);
        setInstituicoesEnsino([...lista]);
      })
      .catch((error) => {
        console.log('Erro na requisição da API.', error);
      });
  };

  // Carrega a lista inicial de instituições assim que o componente é montado
  useEffect(() => {
    listarInstituicoesEnsino();
  }, []);

  // Pesquisa rápida pelo nome da instituição (no_entidade) usando o campo da tela principal
  const buscarHandleClick = () => {
    const termo = termoBusca.trim();

    // Se o campo estiver vazio, recarrega a listagem padrão
    if (!termo) {
      listarInstituicoesEnsino();
      return;
    }

    fetch('http://localhost:5000/instituicoesensino')
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Erro na busca (status ${response.status})`);
        }
        return response.json();
      })
      .then((data) => {
        const lista = Array.isArray(data) ? data : (data.data ?? []);
        const filtrados = lista.filter(
          (item) => item.no_entidade && item.no_entidade.includes(termoBusca),
        );
        setInstituicoesEnsino([...filtrados]);
      })
      .catch((error) => {
        console.log('Erro ao buscar instituição de ensino:', error);
        alert('Não foi possível realizar a busca.');
      });
  };

  // Envia uma nova instituição de ensino via POST para a API a partir de noEntidade e coEntidade
  const handleClickAdicionarIE = (event) => {
    event?.preventDefault();
    console.log('Adicionando uma IE');

    // Validação simples para garantir que nome e código foram preenchidos
    if (!noEntidade.trim() || !coEntidade.trim()) {
      alert('Preencha o nome e o código da instituição.');
      return;
    }

    // Objeto enviado no corpo do POST com os campos iniciais de matrículas zerados
    const novaInstituicao = {
      no_entidade: noEntidade.trim(),
      co_entidade: coEntidade.trim(),
      qt_mat_bas: 0,
      qt_mat_inf: 0,
      qt_mat_fund: 0,
      qt_mat_med: 0,
      qt_mat_prof: 0,
      qt_mat_eja: 0,
      qt_mat_esp: 0,
    };

    fetch('http://localhost:5000/instituicoesensino', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(novaInstituicao),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Falha ao adicionar IE (status ${response.status})`);
        }
        return response.json();
      })
      .then((criada) => {
        // Acrescenta a instituição criada à lista atual, limpa os campos e fecha o modal
        setInstituicoesEnsino((prev) => [...prev, criada]);
        setNoEntidade('');
        setCoEntidade('');
        handleShow();
      })
      .catch((error) => {
        console.error('Erro ao adicionar instituição de ensino:', error);
        alert('Não foi possível adicionar a instituição de ensino.');
      });
  };

  // Remove uma instituição pelo id via DELETE após confirmação do utilizador
  const removerHandleClick = (id) => {
    const confirmou = window.confirm(
      'Tem certeza de que deseja remover esta instituição de ensino?',
    );

    if (!confirmou) {
      return;
    }

    if (id === undefined || id === null) {
      console.log('Item sem ID no servidor; não foi possível enviar DELETE.');
      return;
    }

    console.log('Removendo IE de id:', id);

    fetch(`http://localhost:5000/instituicoesensino/${id}`, {
      method: 'DELETE',
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Falha ao remover (status ${response.status})`);
        }
        // Remove o item eliminado do estado da tabela
        setInstituicoesEnsino((anteriores) =>
          anteriores.filter((item) => item.id !== id),
        );
      })
      .catch((error) => {
        console.log('Erro ao remover instituição de ensino:', error);
        alert('Não foi possível remover a instituição de ensino.');
      });
  };

  // Pesquisa acionada pelo formulário dentro do modal com varios filtros
  const pesquisarModalHandleClick = (filtros) => {
    fetch('http://localhost:5000/instituicoesensino?_page=1&_per_page=1000')
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Erro na busca (status ${response.status})`);
        }
        return response.json();
      })
      .then((data) => {
        // Cria um novo array espalhado a partir de data ou data.data
        const lista = [...(Array.isArray(data) ? data : (data.data ?? []))];

        // Aplica cada filtro preenchido sobre a lista retornada pela API
        const filtrados = lista.filter((item) => {
          if (
            filtros.no_entidade.trim() &&
            !String(item.no_entidade ?? '').includes(filtros.no_entidade.trim())
          ) {
            return false;
          }
          if (
            String(filtros.co_entidade ?? '').trim() &&
            !String(item.co_entidade ?? '').includes(
              String(filtros.co_entidade).trim(),
            )
          ) {
            return false;
          }
          if (
            filtros.co_uf &&
            String(item.co_uf ?? '') !== String(filtros.co_uf)
          ) {
            return false;
          }
          if (
            filtros.co_municipio &&
            String(item.co_municipio ?? '') !== String(filtros.co_municipio)
          ) {
            return false;
          }
          if (
            String(filtros.nu_ano_censo ?? '').trim() &&
            String(item.nu_ano_censo ?? '') !==
              String(filtros.nu_ano_censo).trim()
          ) {
            return false;
          }
          if (
            String(filtros.qt_mat_bas ?? '').trim() &&
            Number(filtros.qt_mat_bas) > 0 &&
            Number(item.qt_mat_bas ?? 0) !== Number(filtros.qt_mat_bas)
          ) {
            return false;
          }
          return true;
        });

        // Atualiza a tabela com os resultados filtrados e fecha o modal
        setInstituicoesEnsino([...filtrados]);
        handleShow();
      })
      .catch((error) => {
        console.log('Erro ao pesquisar instituições:', error);
        alert('Não foi possível realizar a pesquisa.');
      });
  };

  return (
    <>
      {/* Barra superior com input de busca rápida e botões de Pesquisar e Adicionar */}
      <Row className="pt-4">
        <Col xs="10" lg="10">
          <Form.Control
            type="text"
            placeholder="Busca"
            value={termoBusca}
            onChange={(e) => setTermoBusca(e.target.value)}
          />
        </Col>
        
        <Col xs="2" lg="2" className="d-flex gap-2">
          <OverlayTrigger placement="top" overlay={<Tooltip>Buscar</Tooltip>}>
            <Button onClick={buscarHandleClick}>
              <FaMagnifyingGlass />
            </Button>
          </OverlayTrigger>
          <OverlayTrigger
            placement="top"
            overlay={<Tooltip>Adicionar</Tooltip>}
          >
            <Button type="button" onClick={handleShow}>
              <FaPlus />
            </Button>
          </OverlayTrigger>
        </Col>
      </Row>

      {/* Tabela com a listagem das instituições de ensino e ação de remover */}
      <Table striped bordered hover>
        <thead>
          <tr>
            <th>#</th>
            <th>Instituições</th>
          </tr>
        </thead>
        <tbody>
          {instituicoesEnsino.map((instituicaoEnsino, i) => {
            return (
              <tr key={instituicaoEnsino.id ?? `local-${i}`}>
                <td>{i + 1}</td>
                <td>
                  {instituicaoEnsino.no_entidade}{' '}
                  <OverlayTrigger
                    placement="top"
                    overlay={<Tooltip>Remover</Tooltip>}
                  >
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => removerHandleClick(instituicaoEnsino.id)}
                    >
                      <FaTrash />
                    </Button>
                  </OverlayTrigger>
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>
      
      {/* Modal com pesquisa Search, formulário de adição e botões Close e Save */}
      <Modal show={show} onHide={handleShow}>
        <Modal.Header closeButton>
          <Modal.Title>Modal heading</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Search
            form={form}
            setForm={setForm}
            onSearch={pesquisarModalHandleClick}
          />

          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Nome da Instituição</Form.Label>
              <Form.Control
                type="text"
                placeholder="Digite o nome da instituição"
                value={noEntidade}
                onChange={(e) => setNoEntidade(e.target.value)}
              />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Código da Instituição</Form.Label>
              <Form.Control
                type="text"
                placeholder="Digite o código da instituição"
                value={coEntidade}
                onChange={(e) => setCoEntidade(e.target.value)}
              />
            </Form.Group>
          </Form>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={handleShow}>
            Close
          </Button>
          <Button variant="primary" onClick={handleClickAdicionarIE}>
            Save
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default InstituicaoEnsino;

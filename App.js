import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Platform,
} from 'react-native';
import { AntDesign } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function App() {
  const [nomeMateria, setNomeMateria] = useState('');
  const [listaMaterias, setListaMaterias] = useState([]);
  const [idMateriaSelecionada, setIdMateriaSelecionada] = useState(null);
  
  const [dataSelecionada, setDataSelecionada] = useState(new Date());
  const [exibirCalendario, setExibirCalendario] = useState(false);

  useEffect(() => {
    carregarDados();
  }, []);

  useEffect(() => {
    persistirDados();
  }, [listaMaterias]);

  const persistirDados = async () => {
    try {
      const dadosSerializados = JSON.stringify(listaMaterias);
      await AsyncStorage.setItem('@minhas_faltas:materias', dadosSerializados);
    } catch (erro) {
      console.error('Erro ao salvar no storage:', erro);
    }
  };

  const carregarDados = async () => {
    try {
      const dadosSalvos = await AsyncStorage.getItem('@minhas_faltas:materias');
      if (dadosSalvos) {
        setListaMaterias(JSON.parse(dadosSalvos));
      }
    } catch (erro) {
      console.error('Erro ao buscar dados do storage:', erro);
    }
  };

  const adicionarMateria = () => {
    if (nomeMateria.trim() === '') return;

    const novaMateria = {
      id: Date.now().toString(),
      nome: nomeMateria,
      historicoFaltas: [],
    };

    setListaMaterias([...listaMaterias, novaMateria]);
    setNomeMateria('');
  };

  const removerMateria = (id) => {
    const listaFiltrada = listaMaterias.filter((materia) => materia.id !== id);
    setListaMaterias(listaFiltrada);
  };

  const handleMudancaData = (evento, data) => {

    setExibirCalendario(Platform.OS === 'ios');

    if (data && idMateriaSelecionada) {
      const dia = String(data.getDate()).padStart(2, '0');
      const mes = String(data.getMonth() + 1).padStart(2, '0');
      const ano = data.getFullYear();
      const formatada = `Dia ${dia}/${mes}/${ano}`;

      const materiasAtualizadas = listaMaterias.map((materia) => {
        if (materia.id === idMateriaSelecionada) {
          return {
            ...materia,
            historicoFaltas: [
              ...materia.historicoFaltas, 
              { id: Date.now().toString(), dataFormatada: formatada }
            ],
          };
        }
        return materia;
      });

      setListaMaterias(materiasAtualizadas);
      setDataSelecionada(new Date()); 
    }
  };

  const removerFalta = (idFalta) => {
    const materiasAtualizadas = listaMaterias.map((materia) => {
      if (materia.id === idMateriaSelecionada) {
        return {
          ...materia,
          historicoFaltas: materia.historicoFaltas.filter((f) => f.id !== idFalta),
        };
      }
      return materia;
    });
    setListaMaterias(materiasAtualizadas);
  };

  const materiaAtual = listaMaterias.find((m) => m.id === idMateriaSelecionada);

  if (materiaAtual) {
    return (
      <View style={estilos.container}>
        <TouchableOpacity 
          onPress={() => setIdMateriaSelecionada(null)} 
          style={estilos.botaoVoltar}
        >
          <AntDesign name="left" size={20} color="#007AFF" />
          <Text style={estilos.textoBotaoVoltar}>Voltar</Text>
        </TouchableOpacity>

        <Text style={estilos.titulo}>{materiaAtual.nome}</Text>

        <TouchableOpacity 
          style={estilos.botaoCalendario} 
          onPress={() => setExibirCalendario(true)}
        >
          <AntDesign name="calendar" size={20} color="#fff" />
          <Text style={estilos.textoBotaoCalendario}>Registrar Falta</Text>
        </TouchableOpacity>

        {exibirCalendario && (
          <DateTimePicker
            value={dataSelecionada}
            mode="date"
            display="default"
            onChange={handleMudancaData}
          />
        )}

        <FlatList
          data={materiaAtual.historicoFaltas}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={estilos.linhaItem}>
              <Text style={estilos.textoItem}>{item.dataFormatada}</Text>
              <TouchableOpacity onPress={() => removerFalta(item.id)}>
                <AntDesign name="delete" size={22} color="red" />
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={
            <Text style={estilos.textoVazio}>Nenhuma falta registrada nesta matéria.</Text>
          }
        />
      </View>
    );
  }

  return (
    <View style={estilos.container}>
      <Text style={estilos.titulo}>Minhas Matérias</Text>

      <View style={estilos.containerInput}>
        <TextInput
          style={estilos.input}
          placeholder="Ex: Cálculo I, História..."
          value={nomeMateria}
          onChangeText={setNomeMateria}
        />
        <TouchableOpacity style={estilos.botaoAdicionar} onPress={adicionarMateria}>
          <AntDesign name="plus" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={listaMaterias}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={estilos.linhaItem}>
            <TouchableOpacity 
              style={{ flex: 1 }} 
              onPress={() => setIdMateriaSelecionada(item.id)}
            >
              <Text style={estilos.textoItem}>{item.nome}</Text>
              <Text style={estilos.subTexto}>{item.historicoFaltas.length} faltas</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => removerMateria(item.id)}>
              <AntDesign name="delete" size={22} color="red" />
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={
          <Text style={estilos.textoVazio}>Adicione sua primeira matéria para começar.</Text>
        }
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, paddingTop: 60, paddingHorizontal: 20, backgroundColor: '#f5f5f5' },
  titulo: { fontSize: 26, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', color: '#333' },
  botaoVoltar: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  textoBotaoVoltar: { color: '#007AFF', fontSize: 16, marginLeft: 5 },
  containerInput: { 
    flexDirection: 'row', 
    backgroundColor: '#fff', 
    borderRadius: 10, 
    marginBottom: 20, 
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 }
  },
  input: { flex: 1, padding: 15, fontSize: 16 },
  botaoAdicionar: { backgroundColor: '#007AFF', padding: 15, justifyContent: 'center' },
  botaoCalendario: { 
    flexDirection: 'row', 
    backgroundColor: '#28a745', 
    padding: 15, 
    borderRadius: 10, 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginBottom: 20 
  },
  textoBotaoCalendario: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
  linhaItem: { 
    flexDirection: 'row', 
    padding: 15, 
    backgroundColor: '#fff', 
    marginBottom: 10, 
    borderRadius: 10, 
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2
  },
  textoItem: { fontSize: 17, flex: 1, color: '#333' },
  subTexto: { fontSize: 12, color: '#666', marginTop: 2 },
  textoVazio: { textAlign: 'center', marginTop: 40, color: '#999', fontSize: 15 }
});
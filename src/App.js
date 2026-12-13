import { useState } from "react";

const initialFriends = [
  {
    id: 118836,
    name: "Clark",
    image: "https://api.dicebear.com/11.x/lorelei/svg?seed=Clark",
    balance: -7,
  },
  {
    id: 933372,
    name: "Sarah",
    image: "https://api.dicebear.com/11.x/lorelei/svg?seed=Sarah",
    balance: 20,
  },
  {
    id: 499476,
    name: "Anthony",
    image: "https://api.dicebear.com/11.x/lorelei/svg?seed=Anthony",
    balance: 0,
  },
];

export default function App() {
  const [showAddFriend, setShowAddFriend] = useState(false);
  const [friends, setFriends] = useState(initialFriends);
  const [selectedFriend, setSelectedFriend] = useState(null);

  function handleShowAddFriend() {
    // setSelectedFriend(null);
    setShowAddFriend(!showAddFriend);
  }

  function handleAddFriend(friend) {
    setFriends(friends => [...friends, friend]);
    setShowAddFriend(false);
  }

  function handleSelect(friend) {
    setSelectedFriend(selectedFriend?.id === friend.id ? null : friend)
    setShowAddFriend(false)
  }

  function handleSplitBill(value) {
    setFriends(friends => friends.map((friend) => friend.id === selectedFriend.id ? { ...friend, balance: friend.balance + value } : friend))
    setSelectedFriend(null)
  }

  return <div className="app">
    <div className="sidebar">
      <FriendList friends={friends} onSelect={handleSelect} selectedFriend={selectedFriend} />
      {showAddFriend && <FormAddFriend onAddFriends={handleAddFriend} />}
      <Button onClick={handleShowAddFriend}>{showAddFriend ? 'Close' : 'Add Friend'}</Button>
    </div>
    {selectedFriend && <FormSplitBill key={selectedFriend.id} selectedFriend={selectedFriend} onSplitBill={handleSplitBill} />}
  </div>
}

function FriendList({ friends, onSelect, selectedFriend }) {
  return <ul>
    {friends.map(friend => <Friend friend={friend} selectedFriend={selectedFriend} onSelect={onSelect} key={friend.id} />)}
  </ul>
}

function Friend({ friend, onSelect, selectedFriend }) {
  const isSelected = friend.id === selectedFriend?.id;

  return <li className={isSelected ? 'selected' : ''}>
    <img src={friend.image} alt={friend.name}></img>
    <h3>{friend.name}</h3>

    {friend.balance > 0 && <p className="green">
      {friend.name} owes user {friend.balance}€
    </p>}

    {friend.balance < 0 && <p className="red">
      You owe {friend.name} {Math.abs(friend.balance)}€
    </p>}

    {friend.balance === 0 && <p>
      You and {friend.name} are even
    </p>}

    <Button onClick={(e) => onSelect(friend)}>{isSelected ? 'Close' : 'Select'}</Button>
  </li>
}

function FormAddFriend({ onAddFriends }) {
  const [name, setName] = useState('');
  const [image, setImage] = useState('https://api.dicebear.com/11.x/lorelei/svg');

  function handleSubmit(e) {
    e.preventDefault();
    if (!name || !image) return;

    const id = crypto.randomUUID();

    const newFriend = {
      name,
      image: `${image}?seed=${id}`,
      id,
      balance: 0
    }
    onAddFriends(newFriend);

    setImage('https://api.dicebear.com/11.x/lorelei/svg');
    setName('');
  }

  return <form className="form-add-friend" onSubmit={handleSubmit}>
    <label>👯‍♂️ Friend name</label>
    <input type="text" value={name} onChange={(e) => setName(e.target.value)} />

    <label>🏞️ Image URL</label>
    <input type="text" value={image} onChange={(e) => setImage(e.target.value)} />

    <Button>Add</Button>
  </form>
}

function Button({ children, onClick }) {
  return <button className="button" onClick={onClick}>{children}</button>
}

function FormSplitBill({ selectedFriend, onSplitBill }) {
  const [bill, setBill] = useState(0);
  const [paidByUser, setPaidByUser] = useState(0);
  const [whoPays, setWhoPays] = useState('user');
  const paidByFriend = bill - paidByUser;
  // const cost = whoPays === 'user' ? selectedFriend.balance + paidByFriend : selectedFriend.balance - paidByUser;

  // const changedSelectedFriend = { ...selectedFriend, balance: cost }

  function handleSubmit(e) {
    e.preventDefault();
    if (!bill || !paidByUser) return;

    onSplitBill(whoPays === 'user' ? paidByFriend : -paidByUser);
  }

  return <form className="form-split-bill" onSubmit={handleSubmit}>
    <h2>Split a bill with {selectedFriend.name}</h2>

    <label>💶 Bill value</label>
    <input type="text" value={bill} onChange={(e) => {
      if (isNaN(Number(e.target.value))) return;
      setBill(Number(e.target.value))
    }} />
    <label>👱 Your part</label>
    <input type="text" value={paidByUser} onChange={(e) => {
      if (isNaN(Number(e.target.value))) return;
      const cost = Number(e.target.value);
      setPaidByUser(cost > bill ? paidByUser : cost)
    }} />
    <label>👯‍♂️ {selectedFriend.name}'s part</label>
    <input type="text" disabled value={bill - paidByUser} />

    <label>🤑 Who is paying the bill?</label>
    <select value={whoPays} onChange={(e) => setWhoPays(e.target.value)}>
      <option value='user'>You</option>
      <option value='friend'>{selectedFriend.name}</option>
    </select>

    <Button>Split bill</Button>
  </form>
}